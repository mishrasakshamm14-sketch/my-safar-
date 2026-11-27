# Contributing to Safar (सफ़र)

Thank you for your interest in improving **Safar**!

## Development Workflow

1. **Fork & Clone** the repository and create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. **Environment Setup:** Copy `.env.example` to `.env`. Never commit `.env`, `.env.local`, `.vercel/`, or local `.db` files.
3. **Run Backend Checks:**
   ```bash
   PYTHONPATH=services/api pytest tests/api -v
   ```
4. **Run Frontend Type & Build Checks:**
   ```bash
   cd apps/web
   npm ci
   npm run build
   ```
5. **Open a Pull Request:** Describe what changed, why it helps Indian road travellers, and confirm all 30+ backend tests and the frontend build pass cleanly.

## Guidelines
- Keep UI consistent with Safar's palette (Forest Black `#18251D`, Terracotta `#BC6039`, Sandstone `#D6C4A5`, Warm Ivory `#F5F0E6`, Mountain Slate `#46545C`, Expedition Olive `#697653`; reserve Red `#DC2626` strictly for emergencies).
- Never hardcode demo/example trips into authenticated user accounts.
- Never fabricate vehicle telemetry or unauthorized emergency service APIs.
