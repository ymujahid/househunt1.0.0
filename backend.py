import http.server
import socketserver
import json
import os

PORT = int(os.environ.get("PORT", 8000))
FRONTEND_DIR = os.path.join(os.path.dirname(__file__), 'frontend')

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=FRONTEND_DIR, **kwargs)
        
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

    def do_GET(self):
        # Serve index.html for root or known frontend routes to support SPA
        if self.path == '/' or self.path.startswith('/?'):
            self.path = '/index.html'
        return super().do_GET()

    def do_POST(self):
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length)
        
        try:
            data = json.loads(post_data.decode('utf-8')) if post_data else {}
        except json.JSONDecodeError:
            data = {}

        if self.path == '/api/auth/signup':
            self._send_json_response({'status': 'success', 'user': data.get('email')})
        elif self.path == '/api/hunts':
            # Mocking timely feedback AI response
            self._send_json_response({
                'status': 'success', 
                'message': 'AI matched 3 properties to your preferences.',
                'matches': [
                    {"id": 1, "address": "123 Elegance Blvd", "price": "$1,500/mo"},
                    {"id": 2, "address": "456 Modern Ave", "price": "$1,800/mo"},
                    {"id": 3, "address": "789 Professional Pkwy", "price": "$1,650/mo"}
                ]
            })
        elif self.path == '/api/payments':
            self._send_json_response({'status': 'success', 'transactionId': 'TXN12345XYZ', 'message': 'Payment successful. No hidden setup fees applied.'})
        elif self.path == '/api/contracts':
            self._send_json_response({'status': 'success', 'contractId': 'CTR-9876', 'message': 'Contract digital signature verified.'})
        else:
            self.send_error(404, "API endpoint not found")

    def _send_json_response(self, response_data, status_code=200):
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(response_data).encode('utf-8'))

if __name__ == '__main__':
    # Render and other cloud providers require binding to 0.0.0.0
    with socketserver.TCPServer(("0.0.0.0", PORT), CustomHTTPRequestHandler) as httpd:
        print(f"Serving at port {PORT}")
        httpd.serve_forever()
