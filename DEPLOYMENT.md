# Deploying Safar (सफ़र) to GitHub & Vercel (Free HTTPS Worldwide)

Safar is configured as a **Full-Stack Vercel + GitHub** project (`vercel.json` + `api/index.py` + React Vite PWA) and also supports Docker/Render deployment.

---

## Step 1 — Push to a Private GitHub Repository (1 Minute)

Sensitive files (`.env`, `safar.db`, `.venv/`, `.tools/`, keys, logs) are already hidden by `.gitignore` and will **never** be uploaded.

1. Create a new **Private** repository named `safar` at [github.com/new](https://github.com/new).
2. Inside `C:\Users\mishr\OneDrive\Desktop\safar`, run:
   ```powershell
   git remote add origin https://github.com/<YOUR-GITHUB-USERNAME>/safar.git
   git push -u origin main
   ```

---

## Step 2 — Deploy Live on Vercel (2 Minutes, Free HTTPS)

1. Go to [vercel.com](https://vercel.com) → Sign in with GitHub → **Add New Project** → Import your `safar` repo.
2. Vercel automatically detects `vercel.json` (builds the React PWA + mounts the Python FastAPI backend at `/api/*`).
3. Before clicking **Deploy**, add these **Environment Variables** in Vercel:
   - `ENVIRONMENT` = `production`
   - `SECRET_KEY` = *(paste a random 64-character string, e.g. from `python -c "import secrets; print(secrets.token_hex(32))"`)
   - `ALLOWED_ORIGINS` = `https://<your-project>.vercel.app`
   - `DATABASE_URL` = *(Free managed PostgreSQL connection string from [neon.tech](https://neon.tech) or Vercel Storage Postgres so user accounts persist permanently!)*
4. **Enable Real "Forgot Password" Emails** (choose either free option):
   - **Option A — Resend (Free 3,000 emails/month at [resend.com](https://resend.com))**:
     - `RESEND_API_KEY` = `re_...`
     - `SMTP_FROM` = `Safar Security <onboarding@resend.dev>` *(or your verified domain)*
   - **Option B — Gmail App Password (Free)**:
     - `SMTP_HOST` = `smtp.gmail.com`
     - `SMTP_PORT` = `587`
     - `SMTP_USER` = `yourgmail@gmail.com`
     - `SMTP_PASS` = *(16-character Google App Password)*
     - `SMTP_FROM` = `Safar Security <yourgmail@gmail.com>`
5. Click **Deploy**. In ~60 seconds, Safar is live worldwide on mobile & laptop browsers with automatic HTTPS (e.g. `https://mysafar-app.vercel.app`)!

---

## Step 3 — Custom Domain & Google Search Indexing

- **Free Domain**: Vercel gives you a free HTTPS subdomain (`https://<available-name>.vercel.app`) automatically.
- **Custom `.com` / `.in` Domain**: `.com` and `.in` domains are paid ICANN registrations (never free, and `mysafar.com` is already taken). To attach your own domain (e.g. `safarroad.in`, `getsafar.in`, `mysafarapp.com`), purchase it at Cloudflare Registrar / Namecheap / GoDaddy and add it in **Vercel → Settings → Domains**, then update `ALLOWED_ORIGINS` and `apps/web/public/sitemap.xml`.
- **Google Search Indexing**: Verify your live URL in [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.
