"""
Переходник для хостингов, которые запускают сайты через WSGI (PythonAnywhere и похожие).

server.py — обычный самостоятельный сервер. Здесь тот же обработчик Handler
вызывается на каждый запрос, поэтому вход, подписки, админка и прогресс
работают точно так же, как при запуске `python server.py`.

Настройки через переменные окружения (необязательно):
    D01_DATA    — папка с данными (по умолчанию server_data рядом с этим файлом)
    D01_SECURE  — 1: cookie только по HTTPS (по умолчанию), 0: для проверки на своём компьютере по http

Первого администратора создают в консоли:  python3 server.py create-admin <логин>
"""
import io, os, sys
from http.client import HTTPMessage
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import server as S  # noqa: E402

S.Handler.store = S.Store(os.path.abspath(os.environ.get('D01_DATA', os.path.join(HERE, 'server_data'))))
S.Handler.secure = os.environ.get('D01_SECURE', '1') != '0'
S.Handler.trust_proxy = False
S.Handler.setup_token = None  # ссылка-приглашение для первого админа здесь не нужна: админа создают в консоли

HOP = {'connection', 'keep-alive', 'transfer-encoding', 'proxy-connection', 'upgrade'}
METHODS = {'GET', 'HEAD', 'POST', 'DELETE'}


class _Req(S.Handler):
    """Обработчик без сокета: запрос берём из environ, ответ пишем в память."""

    def __init__(self, environ, body):
        # базовый __init__ не вызываем — он сам читает сокет
        self.directory = S.ROOT
        self.rfile = io.BytesIO(body)
        self.wfile = io.BytesIO()
        self.server = None
        self.request = None
        self.close_connection = True
        # настоящий IP посетителя: PythonAnywhere сам ставит X-Real-IP на входе (нужен для лимита попыток входа)
        ip = environ.get('HTTP_X_REAL_IP') or environ.get('REMOTE_ADDR') or '0.0.0.0'
        self.client_address = (ip.split(',')[0].strip(), 0)
        self.command = environ['REQUEST_METHOD'].upper()
        raw = environ.get('REQUEST_URI')
        if not raw:
            raw = quote(environ.get('PATH_INFO', '/').encode('latin-1'), safe="/:@!$&'()*+,;=-._~%")
            if environ.get('QUERY_STRING'):
                raw += '?' + environ['QUERY_STRING']
        self.path = raw
        self.request_version = 'HTTP/1.1'
        self.requestline = f'{self.command} {raw} HTTP/1.1'
        h = HTTPMessage()
        for k, v in environ.items():
            if k.startswith('HTTP_'):
                h[k[5:].replace('_', '-').title()] = v
        if environ.get('CONTENT_TYPE'):
            h['Content-Type'] = environ['CONTENT_TYPE']
        if environ.get('CONTENT_LENGTH'):
            h['Content-Length'] = environ['CONTENT_LENGTH']
        self.headers = h


def application(environ, start_response):
    method = environ.get('REQUEST_METHOD', 'GET').upper()
    if method not in METHODS:
        start_response('405 Method Not Allowed', [('Content-Type', 'text/plain; charset=utf-8'), ('Content-Length', '18')])
        return [b'method not allowed']
    try:
        n = int(environ.get('CONTENT_LENGTH') or 0)
    except ValueError:
        n = 0
    # больше лимита не читаем: Handler сам ответит 413 по заголовку Content-Length
    body = environ['wsgi.input'].read(n) if 0 < n <= S.MAX_BODY else b''

    req = _Req(environ, body)
    getattr(req, 'do_' + method)()

    raw = req.wfile.getvalue()
    head, _, payload = raw.partition(b'\r\n\r\n')
    lines = head.decode('latin-1').split('\r\n')
    status = lines[0].split(' ', 1)[1] if ' ' in lines[0] else '500 Internal Server Error'
    headers = []
    for line in lines[1:]:
        k, _, v = line.partition(':')
        if k and k.strip().lower() not in HOP:
            headers.append((k.strip(), v.strip()))
    start_response(status, headers)
    return [b'' if method == 'HEAD' else payload]
