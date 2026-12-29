import os
import socket
import threading
import webbrowser
from pathlib import Path

from dotenv import load_dotenv
import uvicorn

if __name__ == "__main__":
    os.chdir(Path(__file__).resolve().parent)
    load_dotenv()
    port = int(os.environ.get("PORT", "8000"))
    with socket.socket() as s:
        if s.connect_ex(("127.0.0.1", port)) == 0:
            raise SystemExit(f"Port {port} is already in use. Stop the other app or change PORT in .env.")
    print(f"Open http://127.0.0.1:{port} in your browser. Press Ctrl+C to stop.")
    if os.getenv("OPEN_BROWSER", "1") == "1":
        threading.Timer(1.5, lambda: webbrowser.open(f"http://127.0.0.1:{port}")).start()
    uvicorn.run("app:app", host="127.0.0.1", port=port)
