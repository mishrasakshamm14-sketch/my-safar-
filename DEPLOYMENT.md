# Deploying Safar (सफ़र) to GitHub & Vercel

Safar is configured as a **Full-Stack Vercel + Neon PostgreSQL** application (`vercel.json` + `api/index.py` + React Vite PWA) and also supports Docker Compose and Render deployments.

- **Live Production App:** [https://mysafar.vercel.app](https://mysafar.vercel.app)

---

## Step 1 — Push to GitHub

Sensitive files (`.env`, `.env.local`, `.vercel/`, `safar.db`, `.venv/`, `.tools/`, `node_modules/`, keys, and logs) are excluded via `.gitignore` and will never be uploaded.

1. Create a new repository named `safar` at [github.com/new](https://github.com/new).
2. From the repository root, connect and push:
   ```bash
   git remote add origin https://github.com/mishrasakshamm14-sketch/my-safar-.git
   git branch -M main
   git push -u origin main
   ```

---

## Step 2 — Connect GitHub to Vercel & Configure Environment Variables

1. Open [vercel.com](https://vercel.com) → **Add New Project** (or **Existing Project → Settings → Git**) and import your `safar` GitHub repository so every push to `main` deploys automatically.
2. Vercel detects `vercel.json`, builds the React PWA into `public/` and `services/api/app/static/`, and deploys the Python 3.12 FastAPI serverless function (`api/index.py`) using `requirements.txt` (including `psycopg[binary]` for Neon PostgreSQL).
3. Configure these **Environment Variables** in Vercel (**Settings → Environment Variables**):

   | Variable | Value / Notes |
   | :--- | :--- |
   | `ENVIRONMENT` | `production` |
   | `SECRET_KEY` | Random 64-char hex string (`python -c "import secrets; print(secrets.token_hex(32))"`) |
   | `ALLOWED_ORIGINS` | `https://mysafar.vercel.app` *(or your custom domain)* |
   | `APP_PUBLIC_URL` | `https://mysafar.vercel.app` |
   | `DATABASE_URL` | Managed PostgreSQL URL (Neon via Vercel Storage Integration) |

4. **Enable Real "Forgot Password" Recovery Emails** (choose either option):
   - **Option A — Gmail App Password (Free, no custom domain required):**
     - `SMTP_HOST` = `smtp.gmail.com`
     - `SMTP_PORT` = `587`
     - `SMTP_USER` = `yourgmail@gmail.com`
     - `SMTP_PASS` = *(16-character Google App Password)*
     - `SMTP_FROM` = `Safar Security <yourgmail@gmail.com>`
   - **Option B — Resend API (Requires a verified custom domain):**
     - `RESEND_API_KEY` = `re_...`
     - `SMTP_FROM` = `Safar Security <no-reply@yourdomain.com>`

5. Click **Deploy** (or run `npx vercel deploy --prod` locally). Verify health at `/api/v1/admin/health`.

---

## Step 3 — Custom Domain & Search Indexing (Optional)

- **Free HTTPS Domain:** `https://mysafar.vercel.app` is provisioned automatically with TLS.
- **Custom Domain:** Add your purchased `.in` / `.com` domain in **Vercel → Settings → Domains**, then update `ALLOWED_ORIGINS`, `APP_PUBLIC_URL`, and `apps/web/public/sitemap.xml`.
- **Google Search Console:** Verify ownership and submit `/sitemap.xml`.
