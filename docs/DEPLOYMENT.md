# Deployment Guide

## Frontend

Build the static frontend:

```bash
npm run build
```

Deploy the `dist` folder to a static host such as Vercel, Netlify, GitHub Pages, Nginx, or Azure Static Web Apps.

Set the backend URL at build time:

```text
VITE_API_URL=https://your-api.example.com
```

## Backend

Install Python dependencies:

```bash
pip install -r backend/requirements.txt
```

Run locally:

```bash
python backend/app.py
```

Run in production with Gunicorn:

```bash
gunicorn --chdir backend -w 2 -b 0.0.0.0:5000 app:app
```

Recommended environment variables:

```text
PORT=5000
FLASK_DEBUG=0
```

## Production Notes

- Put Flask behind HTTPS.
- Add rate limiting before exposing public APIs.
- Validate maximum graph size for public deployments.
- Serve frontend and backend separately for simpler scaling.
