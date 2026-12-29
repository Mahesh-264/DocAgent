# DocAgent

Extract text from documents, locate relevant passages with page references and create useful notes.

## Quick start on Windows

Prerequisites: Python 3.11 or 3.12 (install from https://www.python.org/downloads/ and enable PATH if offered), internet for the first dependency installation. No npm, database or paid service needed.

1. Extract this ZIP into its own folder.
2. Open the extracted DocAgent folder in VS Code.
3. Double-click **start.bat**, or run it in Command Prompt. It creates a virtual environment, installs dependencies, copies .env.example to .env (if absent) and starts the server.
4. Browser should open automatically. If not: http://127.0.0.1:8005
5. Click **Load example**, select **Local** mode and click **Search document**. Press Ctrl+C in the terminal to stop.

Manual setup (Windows PowerShell, from project folder; no activation required):

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
.\.venv\Scripts\python.exe run.py
```

If py is unavailable but python works, replace py -3 with python. Do not overwrite an existing .env containing a key.

macOS/Linux:

```sh
sh start.sh
```

## Gemini AI mode (optional)

- Visit https://aistudio.google.com/app/apikey and create a key for a project eligible for the free tier.
- Keep billing disabled if your goal is ₹0. Free models and quotas can change; check current model availability and limits in AI Studio.
- Open the local .env (copy .env.example first if you used manual setup). Set GEMINI_API_KEY to your key. Default model is gemini-3.5-flash-lite; change GEMINI_MODEL if your project requires another supported text model.
- Restart the server. Select Gemini mode, then confirm you wish to send your input and extracted context to Google. Never submit credentials, confidential documents or proprietary code without authorization.
- The key stays on the backend. .env is excluded from Git and Docker image builds. Local mode does not contact Google.
- Responses are suggestions, not verified outputs. Review generated code and data before using. No automatic execution, retries or billing activation.

## Docker (optional)

Install Docker Desktop/Engine with Compose. Ensure .env exists: copy .env.example to .env if necessary. Then run:

```sh
docker compose up --build
```

Open http://127.0.0.1:8005. Stop with docker compose down. The container uses port 8000 internally; the host port is unique per project.
Do not expose this development server publicly: it has no authentication, per-user isolation, or production rate limits.

## API & testing

- GET /api/health
- GET /api/config
- POST /api/analyze: multipart form fields with JSON object (see example.json), mode local or ai, optional file where supported.
- Swagger UI: http://127.0.0.1:8005/docs
- Run tests after installation: python -m unittest discover -s tests -v (use .venv Python on Windows).
- Local outputs are deterministic and useful; AI output requires a valid configured key and network. The bundled tests mock Gemini rather than making paid or external requests.

## Structure

app.py — FastAPI routes and Gemini REST integration
engine.py — DocAgent local processing
util.py — output/document helpers
static/ — responsive HTML/CSS/JavaScript frontend
project.json — UI/project configuration
run.py — local server launcher
tests/ — automated basic integration tests
Dockerfile / compose.yaml — optional container setup

## Scope

Single-user local MVP, not production software. Static frontend replaces a React/Vite build step for faster setup. No user accounts or persistent database; output can be copied/downloaded. Files are processed in memory with input limits. Gemini mode uses generated suggestions, and provider availability is not guaranteed.

## Verification

Backend integration tests and live local HTTP startup were run successfully during packaging. Gemini calls were mocked; a live Gemini key was not supplied. Docker, the Windows launcher and interactive browser rendering were not exercised in the packaging environment. Use the supplied local example to verify on your own machine.
