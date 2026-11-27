# Security & Emergency Safety Policy

## Security Architecture

Safar implements defense-in-depth controls across the frontend PWA and FastAPI backend:

- **Strict Authentication:** All private user APIs enforce valid HS256 JWT tokens with zero guest fallback (`401 Unauthorized` on missing, expired, or invalid tokens).
- **Password Storage:** Bcrypt (cost factor 12) for all user passwords.
- **Password Reset Tokens:** 6-digit recovery codes are stored only as HMAC-SHA256 hashes, expire after 15 minutes, and are invalidated immediately after use.
- **Rate Limiting:** Sliding-window per-IP rate limits protect login, registration, password reset, and SOS dispatch routes.
- **Security Headers:** Strict `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Cache-Control: no-store` on authentication routes.
- **Data Privacy:** Users can export, edit, or permanently delete their account and associated records directly inside **Account & Security**.

---

## Emergency & Bluetooth SOS Disclaimer

- **Official Emergency Mechanisms Only:** Safar connects users to India's Unified Emergency Number **112**, **Ambulance 108**, and **Police 100** strictly through officially supported device dialing (`tel:`) and user-authorized messaging channels (SMS, WhatsApp, email). It never fabricates or calls unauthorized government dispatch APIs.
- **Operating System & Hardware Limits:** Web Bluetooth (BLE), smartphone accelerometers/gyroscopes, GPS, and Screen Wake Lock depend on browser, hardware, and OS permissions (especially when a screen is locked or backgrounded). Always keep **Safe SOS Testing Mode** verified before long rides, and never rely solely on software sensors in life-threatening emergencies.
- **Disconnect Safety:** Bluetooth disconnection alone never triggers an automatic SOS alert; instead, Safar notifies the user that vehicle monitoring has paused.

---

## Reporting a Vulnerability

Please do **not** open a public GitHub issue for security vulnerabilities. Report suspected issues privately to the repository maintainer with reproduction steps so a fix can be verified and deployed before disclosure.
