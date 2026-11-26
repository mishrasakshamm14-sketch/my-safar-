import json
import logging
import smtplib
import urllib.request
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Dict, Any
from app.core.config import settings

logger = logging.getLogger("safar.email")


def _build_reset_email_html(full_name: str, code: str) -> str:
    safe_name = (full_name or "Traveller").replace("<", "").replace(">", "")
    return f"""
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#F5F0E6; padding:32px; color:#18251D;">
      <div style="max-width:520px; margin:0 auto; background:#FFFFFF; border:1px solid #D6C4A5; border-radius:20px; overflow:hidden;">
        <div style="background:#18251D; padding:24px 28px; color:#F5F0E6;">
          <h1 style="margin:0; font-size:24px; letter-spacing:0.5px;">SAFAR <span style="color:#C25933;">सफ़र</span></h1>
          <p style="margin:6px 0 0; font-size:12px; color:#D6C4A5; font-style:italic;">The journey is yours.</p>
        </div>
        <div style="padding:28px;">
          <p style="margin:0 0 12px; font-size:15px;">Hello <strong>{safe_name}</strong>,</p>
          <p style="margin:0 0 20px; font-size:14px; line-height:1.6; color:#334155;">
            We received a request to reset your private Safar account password. Enter this one-time 6-digit recovery code to set a new password and sign back in:
          </p>
          <div style="background:#F5F0E6; border:2px dashed #C25933; border-radius:14px; padding:18px; text-align:center; margin:20px 0;">
            <span style="font-family:monospace; font-size:32px; font-weight:800; letter-spacing:8px; color:#18251D;">{code}</span>
          </div>
          <p style="margin:0 0 10px; font-size:12px; color:#475569;">
            This code expires in <strong>15 minutes</strong> and can only be used once.
          </p>
          <p style="margin:0; font-size:12px; color:#64748B;">
            If you did not request a password reset, you can safely ignore this email — your password remains encrypted and unchanged.
          </p>
        </div>
        <div style="background:#F8F5EE; padding:14px 28px; font-size:11px; color:#64748B; border-top:1px solid #E8DFCE;">
          Safar Private Security Shield · Never share your recovery code with anyone.
        </div>
      </div>
    </div>
    """


def send_password_reset_email(to_email: str, full_name: str, code: str) -> Dict[str, Any]:
    """
    Sends a password recovery email using Resend API or SMTP (Gmail/Brevo/SendGrid).
    In local development without SMTP/Resend configured, returns dev_preview mode cleanly
    (NEVER returned when ENVIRONMENT=production).
    """
    subject = "Safar (सफ़र) — Your Password Recovery Code"
    plain_text = (
        f"Hello {full_name or 'Traveller'},\n\n"
        f"Your Safar password reset code is: {code}\n\n"
        "This code expires in 15 minutes and can only be used once.\n"
        "If you did not request this, ignore this email — your account stays safe."
    )
    html_body = _build_reset_email_html(full_name, code)

    # Option 1: Resend HTTPS API (Zero-friction cloud email delivery)
    if settings.RESEND_API_KEY:
        try:
            payload = json.dumps({
                "from": settings.SMTP_FROM,
                "to": [to_email],
                "subject": subject,
                "html": html_body,
                "text": plain_text,
            }).encode("utf-8")
            req = urllib.request.Request(
                "https://api.resend.com/emails",
                data=payload,
                headers={
                    "Authorization": f"Bearer {settings.RESEND_API_KEY}",
                    "Content-Type": "application/json",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                if 200 <= resp.status < 300:
                    return {"sent": True, "provider": "resend"}
        except Exception as exc:
            logger.error("Resend email delivery failed: %s", type(exc).__name__)
            return {"sent": False, "provider": "resend"}

    # Option 2: Standard SMTP (Gmail App Password, Brevo, SendGrid, Zoho, etc.)
    if settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASS:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = settings.SMTP_FROM
            msg["To"] = to_email
            msg.attach(MIMEText(plain_text, "plain", "utf-8"))
            msg.attach(MIMEText(html_body, "html", "utf-8"))

            if settings.SMTP_PORT == 465:
                with smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
                    server.login(settings.SMTP_USER, settings.SMTP_PASS)
                    server.sendmail(settings.SMTP_USER, [to_email], msg.as_string())
            else:
                with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
                    server.starttls()
                    server.login(settings.SMTP_USER, settings.SMTP_PASS)
                    server.sendmail(settings.SMTP_USER, [to_email], msg.as_string())
            return {"sent": True, "provider": "smtp"}
        except Exception as exc:
            logger.error("SMTP email delivery failed: %s", type(exc).__name__)
            return {"sent": False, "provider": "smtp"}

    # Option 3: Local development preview (strictly disabled in production)
    if not settings.is_production:
        logger.info("Local dev password reset code generated for %s", to_email)
        return {"sent": True, "provider": "local_dev_preview", "dev_preview_code": code}

    logger.warning("Email provider not configured in production (set RESEND_API_KEY or SMTP_*).")
    return {"sent": False, "provider": "unconfigured"}
