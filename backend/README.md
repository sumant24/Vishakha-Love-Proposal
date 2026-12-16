# Python Flask Backend for Vishakha Proposal Alerts

Hosts `POST /api/share-moment` and `GET /health` with:
- CORS restricted to `ALLOWED_ORIGINS` (defaults to `https://sumant24.github.io`, `http://localhost:5173`, `http://127.0.0.1:5173`)
- 8 KB payload limit + strict HTML escaping & newline stripping
- Distinct one-time global locks (`yes-alert-sent` and `share-moment-sent`), backed by Upstash Redis / Vercel KV when `UPSTASH_REDIS_REST_*` or `KV_REST_API_*` are set
- Email delivery via `RESEND_API_KEY` (preferred) or `GMAIL_USER` + `GMAIL_APP_PASSWORD` (`smtplib.SMTP_SSL`)

## Run Locally
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

## Deploy (Render / Railway / PythonAnywhere)
1. Deploy `love-proposal/backend` with build command `pip install -r requirements.txt` and start command `gunicorn app:app --bind 0.0.0.0:$PORT`.
2. Add environment variables in the host dashboard:
   - `ALLOWED_ORIGINS=https://sumant24.github.io`
   - `RESEND_API_KEY` + `ALERT_TO_EMAIL` (or `GMAIL_USER` + `GMAIL_APP_PASSWORD`)
   - Optional: `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`
3. Copy your deployed URL (e.g. `https://vishakha-proposal-api.onrender.com/api/share-moment`) into `SITE_CONFIG.shareMomentEndpoint` in `src/data/content.js` and push to `main`.

