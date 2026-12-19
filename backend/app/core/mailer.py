import os
import smtplib
from email.message import EmailMessage

import httpx

MAIL_BACKEND = os.getenv("MAIL_BACKEND", "smtp")  # "smtp" | "resend"

# ---- SMTP ----
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM = os.getenv("SMTP_FROM", SMTP_USER)
SMTP_TLS = os.getenv("SMTP_TLS", "true").lower() == "true"

# ---- Resend ----
RESEND_API_KEY = os.getenv("RESEND_API_KEY", "")
RESEND_FROM = os.getenv("RESEND_FROM", "DPS Minsanté <no-reply@dps-minsante.cm>")


def send_otp_email(to: str, code: str) -> None:
    subject = "Ton code de vérification — DPS Minsanté"
    html = f"""
    <div style="font-family:system-ui,sans-serif;max-width:480px;margin:auto">
      <h2 style="color:#1F6F5C">DPS Minsanté</h2>
      <p>Ton code de vérification est :</p>
      <p style="font-size:32px;font-weight:700;letter-spacing:6px;
                background:#f4f4f4;padding:16px;text-align:center;border-radius:12px">
        {code}
      </p>
      <p style="color:#666;font-size:13px">
        Ce code expire dans 5 minutes. Ne le partage avec personne.
      </p>
    </div>
    """
    text = f"Ton code DPS Minsanté : {code} (valide 5 min)"

    if MAIL_BACKEND == "resend":
        if not RESEND_API_KEY:
            raise RuntimeError("RESEND_API_KEY manquant")
        r = httpx.post(
            "https://api.resend.com/emails",
            headers={"Authorization": f"Bearer {RESEND_API_KEY}"},
            json={
                "from": RESEND_FROM,
                "to": [to],
                "subject": subject,
                "html": html,
                "text": text,
            },
            timeout=10,
        )
        r.raise_for_status()
        return

    # SMTP
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = SMTP_FROM
    msg["To"] = to
    msg.set_content(text)
    msg.add_alternative(html, subtype="html")

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=10) as s:
        if SMTP_TLS:
            s.starttls()
        if SMTP_USER:
            s.login(SMTP_USER, SMTP_PASSWORD)
        s.send_message(msg)