#!/usr/bin/env python3
"""
Сервер курса «Дизайн/01»: вход по логину и паролю, подписки, админка.

Запуск:
    python server.py                      # http://localhost:5173
    python server.py --port 8080 --host 0.0.0.0 --secure-cookies   # на сервере за HTTPS

При первом запуске, пока нет ни одного администратора, в консоль печатается
ссылка для создания первого администратора (одноразовый код).
Также можно создать админа из консоли:
    python server.py create-admin <логин>

Данные хранятся в папке server_data/ (пользователи, сессии, прогресс).
Пароли хранятся только в виде хэшей PBKDF2-SHA256. Только стандартная библиотека Python 3.9+.
Подробная инструкция: ЗАПУСК.md
"""
import argparse, base64, datetime as dt, getpass, hashlib, hmac, json, os, re, secrets, sys, threading, time
from http.cookies import SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, quote, unquote

ROOT = os.path.dirname(os.path.abspath(__file__))
COOKIE = 'd01_session'
SESSION_DAYS = 30
PBKDF2_ITER = 310_000
MAX_BODY = 3 * 1024 * 1024
LOGIN_RE = re.compile(r'^[a-z0-9][a-z0-9._-]{2,31}$')

# что можно открыть без входа
PUBLIC = {'/login.html', '/styles.css', '/i18n.js', '/favicon.ico'}
# только для администратора
ADMIN_ONLY = {'/admin.html', '/admin.js'}
# какие файлы вообще можно отдавать (по расширению)
ALLOWED_EXT = {'.html', '.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico', '.woff', '.woff2', '.txt'}


def now():
    return time.time()


def iso(ts):
    return dt.datetime.fromtimestamp(ts, dt.timezone.utc).isoformat().replace('+00:00', 'Z') if ts else None


# ---------------- пароли ----------------
def hash_password(pw):
    salt = secrets.token_bytes(16)
    h = hashlib.pbkdf2_hmac('sha256', pw.encode('utf-8'), salt, PBKDF2_ITER)
    return f'pbkdf2_sha256${PBKDF2_ITER}${base64.b64encode(salt).decode()}${base64.b64encode(h).decode()}'


def check_password(pw, stored):
    try:
        algo, it, salt, h = stored.split('$')
        if algo != 'pbkdf2_sha256':
            return False
        calc = hashlib.pbkdf2_hmac('sha256', pw.encode('utf-8'), base64.b64decode(salt), int(it))
        return hmac.compare_digest(calc, base64.b64decode(h))
    except Exception:
        return False


def gen_password():
    # легко продиктовать: без похожих символов 0/O, 1/l
    alphabet = 'abcdefghjkmnpqrstuvwxyz23456789'
    return '-'.join(''.join(secrets.choice(alphabet) for _ in range(4)) for _ in range(3))


# ---------------- хранилище ----------------
class Store:
    def __init__(self, path):
        self.dir = path
        os.makedirs(os.path.join(path, 'progress'), exist_ok=True)
        self.lock = threading.RLock()
        self.users = self._load('users.json', {})
        self.sessions = self._load('sessions.json', {})
        self._gc_sessions()

    def _p(self, name):
        return os.path.join(self.dir, name)

    def _load(self, name, default):
        try:
            with open(self._p(name), encoding='utf-8') as f:
                return json.load(f)
        except FileNotFoundError:
            return default

    def _save(self, name, data):
        tmp = self._p(name + '.tmp')
        with open(tmp, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=1)
        os.replace(tmp, self._p(name))

    def save_users(self):
        with self.lock:
            self._save('users.json', self.users)

    def save_sessions(self):
        with self.lock:
            self._save('sessions.json', self.sessions)

    def _gc_sessions(self):
        with self.lock:
            t = now()
            dead = [k for k, s in self.sessions.items() if s['exp'] < t or s['login'] not in self.users]
            for k in dead:
                del self.sessions[k]
            if dead:
                self.save_sessions()

    def has_admin(self):
        return any(u['role'] == 'admin' for u in self.users.values())

    # --- сессии: в файле хранится только хэш токена ---
    def new_session(self, login):
        token = secrets.token_urlsafe(32)
        with self.lock:
            self.sessions[hashlib.sha256(token.encode()).hexdigest()] = {'login': login, 'exp': now() + SESSION_DAYS * 86400}
            self.save_sessions()
        return token

    def session_user(self, token):
        if not token:
            return None
        k = hashlib.sha256(token.encode()).hexdigest()
        with self.lock:
            s = self.sessions.get(k)
            if not s or s['exp'] < now():
                return None
            return self.users.get(s['login'])

    def drop_session(self, token):
        if not token:
            return
        with self.lock:
            if self.sessions.pop(hashlib.sha256(token.encode()).hexdigest(), None):
                self.save_sessions()

    def drop_user_sessions(self, login):
        with self.lock:
            for k in [k for k, s in self.sessions.items() if s['login'] == login]:
                del self.sessions[k]
            self.save_sessions()

    # --- прогресс ученика (копия его localStorage) ---
    def _prog_path(self, login):
        return os.path.join(self.dir, 'progress', login + '.json')

    def get_progress(self, login):
        try:
            with open(self._prog_path(login), encoding='utf-8') as f:
                return json.load(f)
        except FileNotFoundError:
            return {'v': 0, 't': None, 'data': {}}

    def put_progress(self, login, data):
        with self.lock:
            cur = self.get_progress(login)
            p = {'v': cur['v'] + 1, 't': now(), 'data': data}
            tmp = self._prog_path(login) + '.tmp'
            with open(tmp, 'w', encoding='utf-8') as f:
                json.dump(p, f, ensure_ascii=False)
            os.replace(tmp, self._prog_path(login))
            return p

    def del_progress(self, login):
        try:
            os.remove(self._prog_path(login))
        except FileNotFoundError:
            pass


def default_plan():
    return {'title': 'Мой курс', 'c1': list(range(1, 29)), 'c2': [], 'start': dt.date.today().isoformat(),
            'perWeek': 5, 'goal': '', 'msg': '', 'tasks': [], 'strict': False}


def make_user(login, name, password, role='student', days=30, plan=None):
    t = now()
    return {
        'login': login, 'name': name or login, 'role': role, 'pw': hash_password(password),
        'created': t, 'expires': None if role == 'admin' else t + days * 86400,
        'blocked': False, 'plan': plan or default_plan(), 'last_login': None, 'note': '',
    }


def clean_plan(p):
    """Проверяет и нормализует план индивидуального курса из админки."""
    d = default_plan()
    if not isinstance(p, dict):
        return d

    def days(v):
        if not isinstance(v, list):
            return []
        return sorted({int(x) for x in v if str(x).isdigit() and 1 <= int(x) <= 28})

    out = {
        'title': str(p.get('title') or d['title'])[:80],
        'c1': days(p.get('c1', d['c1'])),
        'c2': days(p.get('c2', [])),
        'start': str(p.get('start') or d['start'])[:10],
        'perWeek': max(1, min(7, int(p.get('perWeek') or 5))),
        'goal': str(p.get('goal') or '')[:500],
        'msg': str(p.get('msg') or '')[:2000],
        'tasks': [],
        'strict': bool(p.get('strict')),
    }
    try:
        dt.date.fromisoformat(out['start'])
    except ValueError:
        out['start'] = d['start']
    for i, t in enumerate(p.get('tasks') or []):
        txt = str((t.get('t') if isinstance(t, dict) else t) or '').strip()[:300]
        if txt:
            tid = str((t.get('id') if isinstance(t, dict) else None) or f't{i + 1}')[:20]
            out['tasks'].append({'id': tid, 't': txt})
        if len(out['tasks']) >= 40:
            break
    return out


def public_user(u, full=False):
    t = now()
    exp = u.get('expires')
    r = {
        'login': u['login'], 'name': u['name'], 'role': u['role'], 'expires': iso(exp),
        'daysLeft': None if exp is None else max(0, int((exp - t + 86399) // 86400)),
        'active': not u.get('blocked') and (exp is None or exp > t), 'blocked': bool(u.get('blocked')),
        'plan': u.get('plan') or default_plan(),
    }
    if full:
        r.update({'created': iso(u.get('created')), 'lastLogin': iso(u.get('last_login')), 'note': u.get('note', '')})
    return r


def user_ok(u):
    return bool(u) and not u.get('blocked') and (u.get('expires') is None or u['expires'] > now())


def progress_summary(p):
    """Краткая сводка прогресса ученика для админки."""
    d = p.get('data') or {}

    def js(key):
        try:
            return json.loads(d.get(key) or '{}') or {}
        except Exception:
            return {}

    def lessons(key):
        return sum(1 for v in (js(key).get('lessons') or {}).values() if v)

    xp = js('design-course-1-play').get('xp') or 0
    tasks = sum(1 for v in (js('design-mycourse').get('tasks') or {}).values() if v)
    return {'c1': lessons('design-course-1'), 'c2': lessons('design-course-2'),
            'xp': int(xp) if isinstance(xp, (int, float)) else 0, 'tasks': tasks, 'synced': iso(p.get('t'))}


# ---------------- защита от перебора паролей ----------------
class Limiter:
    def __init__(self, n=8, window=900):
        self.n, self.window, self.hits, self.lock = n, window, {}, threading.Lock()

    def blocked(self, key):
        with self.lock:
            t = now()
            self.hits[key] = [x for x in self.hits.get(key, []) if t - x < self.window]
            return len(self.hits[key]) >= self.n

    def fail(self, key):
        with self.lock:
            self.hits.setdefault(key, []).append(now())

    def reset(self, key):
        with self.lock:
            self.hits.pop(key, None)


# ---------------- HTTP ----------------
class Handler(SimpleHTTPRequestHandler):
    store = None
    limiter = Limiter(n=8)       # попытки на один логин
    ip_limiter = Limiter(n=30)   # попытки с одного IP (в классе за одним Wi-Fi может быть много учеников)
    secure = False
    trust_proxy = False
    setup_token = None
    server_version = 'D01'
    sys_version = ''

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def log_message(self, fmt, *args):
        if self.path.startswith('/api/') or getattr(self, '_code', 200) >= 400:
            sys.stderr.write('%s - %s\n' % (self.address_string(), fmt % args))

    # --- утилиты ---
    def _token(self):
        c = SimpleCookie()
        try:
            c.load(self.headers.get('Cookie') or '')
        except Exception:
            return None
        return c[COOKIE].value if COOKIE in c else None

    def _user(self):
        return self.store.session_user(self._token())

    def _ip(self):
        if self.trust_proxy:
            fwd = self.headers.get('X-Forwarded-For', '').split(',')[0].strip()
            if fwd:
                return fwd
        return self.client_address[0]

    def _send(self, code, body=b'', ctype='application/json; charset=utf-8', headers=None):
        self._code, self._own = code, True
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'same-origin')
        self.send_header('X-Frame-Options', 'SAMEORIGIN')
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)

    def _json(self, code, obj, headers=None):
        self._send(code, json.dumps(obj, ensure_ascii=False).encode('utf-8'), headers=headers)

    def _text(self, code, msg):
        self._send(code, msg.encode('utf-8'), 'text/plain; charset=utf-8')

    def _redirect(self, to):
        self._code, self._own = 302, True
        self.send_response(302)
        self.send_header('Location', to)
        self.send_header('Content-Length', '0')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()

    def end_headers(self):
        # статику браузер должен перепроверять, чтобы обновления курса были видны сразу
        if not getattr(self, '_own', False):
            self.send_header('Cache-Control', 'no-cache')
            self.send_header('X-Content-Type-Options', 'nosniff')
        super().end_headers()

    def _cookie(self, token, max_age):
        parts = [f'{COOKIE}={token}', 'Path=/', 'HttpOnly', 'SameSite=Lax', f'Max-Age={max_age}']
        if self.secure:
            parts.append('Secure')
        return {'Set-Cookie': '; '.join(parts)}

    def _body(self):
        # защита от CSRF: принимаем только JSON и только со своего сайта
        if 'application/json' not in (self.headers.get('Content-Type') or ''):
            raise ValueError('json required')
        origin = self.headers.get('Origin')
        if origin and urlsplit(origin).netloc != self.headers.get('Host'):
            raise PermissionError('bad origin')
        n = int(self.headers.get('Content-Length') or 0)
        if n > MAX_BODY:
            raise OverflowError('too big')
        b = json.loads(self.rfile.read(n) or b'{}')
        if not isinstance(b, dict):
            raise ValueError('object required')
        return b

    # --- маршруты ---
    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        self._own = False
        path = unquote(urlsplit(self.path).path)
        if path.startswith('/api/'):
            return self.api('GET', path)
        if path == '/':
            path = '/index.html'
        if not self._file_allowed(path):
            return self._text(404, 'Not found')
        if path in PUBLIC:
            return self._serve(path, None)
        u = self._user()
        if not u:
            if path.endswith('.html'):
                return self._redirect('/login.html?next=' + quote(self.path, safe=''))
            return self._text(401, 'login required')
        if not user_ok(u):
            if path.endswith('.html'):
                return self._redirect('/login.html?expired=1')
            return self._text(403, 'subscription expired')
        if path in ADMIN_ONLY and u['role'] != 'admin':
            return self._redirect('/my.html') if path.endswith('.html') else self._text(403, 'forbidden')
        return self._serve(path, u)

    def do_POST(self):
        self._own = False
        path = urlsplit(self.path).path
        if not path.startswith('/api/'):
            return self._text(405, 'method not allowed')
        self.api('POST', path)

    def do_DELETE(self):
        self._own = False
        path = urlsplit(self.path).path
        if not path.startswith('/api/'):
            return self._text(405, 'method not allowed')
        self.api('DELETE', path)

    def _file_allowed(self, path):
        if '\x00' in path or '\\' in path:
            return False
        parts = [p for p in path.split('/') if p]
        if not parts or any(p.startswith('.') for p in parts):  # .claude, .., скрытые файлы
            return False
        if parts[0] == 'server_data':
            return False
        if os.path.splitext(path)[1].lower() not in ALLOWED_EXT:  # .py, .json и прочее не отдаём
            return False
        full = os.path.realpath(os.path.join(ROOT, *parts))
        return full.startswith(os.path.realpath(ROOT) + os.sep) and os.path.isfile(full)

    def _serve(self, path, user):
        if not path.endswith('.html'):
            self.path = path
            return super().do_GET() if self.command == 'GET' else super().do_HEAD()
        full = os.path.join(ROOT, *[p for p in path.split('/') if p])
        with open(full, 'rb') as f:
            html = f.read().decode('utf-8')
        boot = '<script src="i18n.js"></script>'
        if user:
            prog = self.store.get_progress(user['login'])
            data = json.dumps({'me': public_user(user), 'prog': {'v': prog['v'], 'data': prog['data']}}, ensure_ascii=False)
            data = data.replace('<', '\\u003c')  # нельзя закрыть <script> изнутри данных
            boot += f'<script>window.__D01={data};</script><script src="auth.js"></script>'
        m = re.search(r'<head[^>]*>', html, re.I)
        html = html[:m.end()] + boot + html[m.end():] if m else boot + html
        self._send(200, html.encode('utf-8'), 'text/html; charset=utf-8')

    # --- API ---
    def api(self, method, path):
        try:
            self._api(method, path)
        except PermissionError:
            self._json(403, {'error': 'forbidden'})
        except OverflowError:
            self._json(413, {'error': 'too_big'})
        except (ValueError, TypeError, KeyError):
            self._json(400, {'error': 'bad_request'})

    def _session_reply(self, login, extra=None):
        token = self.store.new_session(login)
        return self._json(200, dict({'ok': True}, **(extra or {})), self._cookie(token, SESSION_DAYS * 86400))

    def _api(self, method, path):
        st = self.store
        # --- вход ---
        if path == '/api/login' and method == 'POST':
            b = self._body()
            login = str(b.get('login') or '').strip().lower()
            pw = str(b.get('password') or '')
            ip = self._ip()
            if self.ip_limiter.blocked(ip) or self.limiter.blocked('u:' + login):
                return self._json(429, {'error': 'too_many'})
            u = st.users.get(login)
            if not u or not check_password(pw, u['pw']):
                self.ip_limiter.fail(ip)
                self.limiter.fail('u:' + login)
                return self._json(401, {'error': 'wrong'})
            if u.get('blocked'):
                return self._json(403, {'error': 'blocked'})
            if not user_ok(u):
                return self._json(403, {'error': 'expired', 'expires': iso(u.get('expires'))})
            self.limiter.reset('u:' + login)
            with st.lock:
                u['last_login'] = now()
                st.save_users()
            return self._session_reply(login, {'role': u['role']})

        if path == '/api/logout' and method == 'POST':
            st.drop_session(self._token())
            return self._json(200, {'ok': True}, self._cookie('', 0))

        # --- первый администратор (одноразовый код из консоли) ---
        if path == '/api/setup':
            if st.has_admin() or not Handler.setup_token:
                return self._json(410, {'error': 'done'})
            if method == 'GET':
                return self._json(200, {'needed': True})
            b = self._body()
            if self.ip_limiter.blocked(self._ip()):
                return self._json(429, {'error': 'too_many'})
            if not hmac.compare_digest(str(b.get('token') or ''), Handler.setup_token):
                self.ip_limiter.fail(self._ip())
                return self._json(403, {'error': 'token'})
            login = str(b.get('login') or '').strip().lower()
            pw = str(b.get('password') or '')
            if not LOGIN_RE.match(login):
                return self._json(400, {'error': 'login'})
            if len(pw) < 8:
                return self._json(400, {'error': 'short'})
            with st.lock:
                st.users[login] = make_user(login, str(b.get('name') or login).strip()[:80], pw, role='admin')
                st.save_users()
            Handler.setup_token = None
            return self._session_reply(login, {'role': 'admin'})

        # дальше — только для вошедших с активной подпиской
        u = self._user()
        if not u:
            return self._json(401, {'error': 'login'})
        if not user_ok(u):
            return self._json(403, {'error': 'expired'})

        if path == '/api/me' and method == 'GET':
            return self._json(200, public_user(u))

        if path == '/api/password' and method == 'POST':
            b = self._body()
            if not check_password(str(b.get('old') or ''), u['pw']):
                return self._json(403, {'error': 'wrong'})
            new = str(b.get('new') or '')
            if len(new) < 8:
                return self._json(400, {'error': 'short'})
            with st.lock:
                u['pw'] = hash_password(new)
                st.save_users()
            return self._json(200, {'ok': True})

        if path == '/api/progress':
            if method == 'GET':
                return self._json(200, st.get_progress(u['login']))
            if method == 'POST':
                data = self._body().get('data')
                if not isinstance(data, dict) or not all(isinstance(k, str) and isinstance(v, str) for k, v in data.items()):
                    return self._json(400, {'error': 'bad_request'})
                data = {k: v for k, v in data.items()
                        if (k.startswith('design-') and k != 'design-studio-project') or k in ('reader-state', 'site-lang')}
                return self._json(200, {'v': st.put_progress(u['login'], data)['v']})

        # --- админка ---
        if path.startswith('/api/admin/'):
            if u['role'] != 'admin':
                return self._json(403, {'error': 'forbidden'})
            return self._admin(method, path[len('/api/admin/'):], u)

        return self._json(404, {'error': 'not_found'})

    def _admin(self, method, sub, me):
        st = self.store
        if sub == 'users' and method == 'GET':
            with st.lock:
                users = sorted(st.users.values(), key=lambda x: (x['role'] != 'admin', -(x.get('created') or 0)))
                out = []
                for x in users:
                    r = public_user(x, full=True)
                    r['progress'] = progress_summary(st.get_progress(x['login']))
                    out.append(r)
            return self._json(200, {'users': out})

        if sub == 'users' and method == 'POST':
            b = self._body()
            login = str(b.get('login') or '').strip().lower()
            if not LOGIN_RE.match(login):
                return self._json(400, {'error': 'login'})
            role = 'admin' if b.get('role') == 'admin' else 'student'
            pw = str(b.get('password') or '') or gen_password()
            if len(pw) < 8:
                return self._json(400, {'error': 'short'})
            days = max(1, min(3650, int(b.get('days') or 30)))
            with st.lock:
                if login in st.users:
                    return self._json(409, {'error': 'exists'})
                st.users[login] = make_user(login, str(b.get('name') or login).strip()[:80], pw, role, days, clean_plan(b.get('plan')))
                st.users[login]['note'] = str(b.get('note') or '')[:1000]
                st.save_users()
                r = public_user(st.users[login], full=True)
            return self._json(200, {'user': r, 'password': pw})

        m = re.fullmatch(r'users/([a-z0-9._-]+)', sub)
        if not m:
            return self._json(404, {'error': 'not_found'})
        login = m.group(1)
        with st.lock:
            x = st.users.get(login)
            if not x:
                return self._json(404, {'error': 'not_found'})
            if method == 'DELETE':
                if login == me['login']:
                    return self._json(400, {'error': 'self'})
                del st.users[login]
                st.save_users()
                st.drop_user_sessions(login)
                st.del_progress(login)
                return self._json(200, {'ok': True})
            if method != 'POST':
                return self._json(405, {'error': 'method'})
            b = self._body()
            act = b.get('action')
            extra = {}
            if act == 'extend':
                days = max(1, min(3650, int(b.get('days') or 30)))
                base = max(now(), x.get('expires') or now())
                x['expires'] = base + days * 86400
            elif act == 'set_expiry':
                d = dt.date.fromisoformat(str(b.get('date'))[:10])
                x['expires'] = dt.datetime(d.year, d.month, d.day, 23, 59, 59).timestamp()  # конец дня по времени сервера
            elif act == 'reset_password':
                pw = str(b.get('password') or '') or gen_password()
                if len(pw) < 8:
                    return self._json(400, {'error': 'short'})
                x['pw'] = hash_password(pw)
                st.drop_user_sessions(login)
                extra['password'] = pw
            elif act == 'update':
                if 'name' in b:
                    x['name'] = str(b.get('name') or login).strip()[:80]
                if 'note' in b:
                    x['note'] = str(b.get('note') or '')[:1000]
                if 'plan' in b:
                    x['plan'] = clean_plan(b.get('plan'))
            elif act in ('block', 'unblock'):
                if login == me['login']:
                    return self._json(400, {'error': 'self'})
                x['blocked'] = act == 'block'
                if x['blocked']:
                    st.drop_user_sessions(login)
            else:
                return self._json(400, {'error': 'action'})
            if x['role'] == 'admin':
                x['expires'] = None
            st.save_users()
            r = public_user(x, full=True)
            r['progress'] = progress_summary(st.get_progress(login))
        return self._json(200, dict({'user': r}, **extra))


def main():
    ap = argparse.ArgumentParser(description='Сервер курса Дизайн/01')
    ap.add_argument('cmd', nargs='?', choices=['serve', 'create-admin'], default='serve')
    ap.add_argument('login', nargs='?')
    ap.add_argument('--host', default=os.environ.get('HOST', '127.0.0.1'))
    ap.add_argument('--port', type=int, default=int(os.environ.get('PORT', 5173)))
    ap.add_argument('--data', default=os.environ.get('D01_DATA', os.path.join(ROOT, 'server_data')))
    ap.add_argument('--secure-cookies', action='store_true', help='cookie только по HTTPS (включите на настоящем сервере)')
    ap.add_argument('--trust-proxy', action='store_true', help='брать IP из X-Forwarded-For (только за своим nginx/Caddy)')
    a = ap.parse_args()
    store = Store(os.path.abspath(a.data))

    if a.cmd == 'create-admin':
        login = (a.login or input('Логин администратора: ')).strip().lower()
        if not LOGIN_RE.match(login):
            sys.exit('Логин: 3–32 символа, латиница, цифры, точка, дефис, подчёркивание.')
        pw = getpass.getpass('Пароль (мин. 8 символов): ')
        if len(pw) < 8 or pw != getpass.getpass('Повторите пароль: '):
            sys.exit('Пароли не совпадают или слишком короткие.')
        with store.lock:
            store.users[login] = make_user(login, login, pw, role='admin')
            store.save_users()
        print(f'Администратор «{login}» создан.')
        return

    Handler.store = store
    Handler.secure = a.secure_cookies
    Handler.trust_proxy = a.trust_proxy
    httpd = ThreadingHTTPServer((a.host, a.port), Handler)
    host = 'localhost' if a.host in ('127.0.0.1', '0.0.0.0') else a.host
    print(f'Дизайн/01 запущен: http://{host}:{a.port}/   (данные: {store.dir})', flush=True)
    if not store.has_admin():
        Handler.setup_token = secrets.token_urlsafe(16)
        print('\nАдминистратора ещё нет. Откройте ссылку и создайте его (код одноразовый):', flush=True)
        print(f'  http://{host}:{a.port}/login.html?setup={Handler.setup_token}\n', flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()
