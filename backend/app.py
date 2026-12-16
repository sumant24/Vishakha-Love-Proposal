import html
import json
import os
import re
import smtplib
import threading
import urllib.error
import urllib.request
from datetime import datetime, timezone, timedelta
from email.message import EmailMessage
from pathlib import Path
from urllib.parse import urlparse

from dotenv import load_dotenv
from flask import Flask, jsonify, make_response, request

# Load .env from backend/ or parent love-proposal/ during local development
_HERE = Path(__file__).resolve().parent
load_dotenv(_HERE / '.env')
load_dotenv(_HERE.parent / '.env')

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 8 * 1024  # 8 KB cap

LOCK_TTL_SECONDS = 24 * 60 * 60
_local_lock = threading.Lock()
_local_sent_locks = set()

IST = timezone(timedelta(hours=5, minutes=30))


def _sanitize_plain(value, max_len=120):
    if not isinstance(value, str):
        return ''
    cleaned = re.sub(r'[\r\n\t\x00-\x1f\x7f]+', ' ', value).strip()
    return cleaned[:max_len]


def _get_kv_config():
    url = os.getenv('KV_REST_API_URL') or os.getenv('UPSTASH_REDIS_REST_URL')
    token = os.getenv('KV_REST_API_TOKEN') or os.getenv('UPSTASH_REDIS_REST_TOKEN')
    if not url or not token:
        return None
    return url.rstrip('/'), token


def _kv_command(command_args):
    kv = _get_kv_config()
    if not kv:
        return None
    url, token = kv
    req = urllib.request.Request(
        url,
        data=json.dumps(command_args).encode('utf-8'),
        headers={
            'Authorization': f'Bearer {token}',
            'Content-Type': 'application/json',
        },
        method='POST',
    )
    with urllib.request.urlopen(req, timeout=8) as resp:
        return json.loads(resp.read().decode('utf-8'))


def _acquire_lock(lock_key):
    if not _get_kv_config():
        with _local_lock:
            if lock_key in _local_sent_locks:
                return False
            _local_sent_locks.add(lock_key)
            return True

    data = _kv_command(['SET', lock_key, '1', 'NX', 'EX', LOCK_TTL_SECONDS])
    return bool(data and data.get('result') == 'OK')


def _release_lock(lock_key):
    if not _get_kv_config():
        with _local_lock:
            _local_sent_locks.discard(lock_key)
        return

    try:
        _kv_command(['DEL', lock_key])
    except Exception:
        pass


def _get_allowed_origin():
    origin_hdr = request.headers.get('Origin', '').strip()
    referer_hdr = request.headers.get('Referer', '').strip()
    host_hdr = request.headers.get('Host', '').strip().lower()

    configured_raw = os.getenv(
        'ALLOWED_ORIGINS',
        'https://sumant24.github.io,http://localhost:5173,http://127.0.0.1:5173',
    )
    configured = {s.strip().lower() for s in configured_raw.split(',') if s.strip()}

    req_origin = ''
    try:
        if origin_hdr:
            parsed = urlparse(origin_hdr)
            if parsed.scheme and parsed.netloc:
                req_origin = f'{parsed.scheme}://{parsed.netloc}'.lower()
        elif referer_hdr:
            parsed = urlparse(referer_hdr)
            if parsed.scheme and parsed.netloc:
                req_origin = f'{parsed.scheme}://{parsed.netloc}'.lower()
    except Exception:
        return None

    if not req_origin:
        return None

    if req_origin in configured:
        return req_origin

    # Also allow same-host requests (e.g. local Flask tests)
    try:
        if host_hdr and urlparse(req_origin).netloc.lower() == host_hdr:
            return req_origin
    except Exception:
        pass

    return None


def _format_ist_time(iso_str):
    if isinstance(iso_str, str) and iso_str.strip():
        try:
            dt = datetime.fromisoformat(iso_str.replace('Z', '+00:00'))
            return dt.astimezone(IST).strftime('%d %b %Y, %I:%M %p IST')
        except Exception:
            pass
    return datetime.now(IST).strftime('%d %b %Y, %I:%M %p IST')


def _build_email(event_type, payload):
    name = _sanitize_plain(payload.get('name'), 40) or 'Vishakha'
    vibe = _sanitize_plain(payload.get('vibe'), 80)
    pref_time = _sanitize_plain(payload.get('time'), 80)
    ukhana1 = _sanitize_plain(payload.get('ukhanaLine1'), 160)
    ukhana2 = _sanitize_plain(payload.get('ukhanaLine2'), 160)

    try:
        dodge_count = max(0, min(999, int(payload.get('noDodgeCount', 0))))
    except (TypeError, ValueError):
        dodge_count = 0

    formatted_time = _format_ist_time(payload.get('acceptedAt'))

    safe_name = html.escape(name)
    safe_vibe = html.escape(vibe or 'Not selected yet')
    safe_pref_time = html.escape(pref_time or 'Flexible')
    safe_ts = html.escape(formatted_time)
    safe_u1 = html.escape(ukhana1)
    safe_u2 = html.escape(ukhana2)

    if event_type == 'yes':
        subject = f'💖 {name} Said YES!'
        text_body = '\n'.join([
            f'{name} just tapped YES on your proposal page!',
            '',
            f'Time (IST): {formatted_time}',
            f'NO Button Dodges: {dodge_count}',
        ])
        html_body = f"""
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #FFF5F8; border: 1.5px solid #FFB3CC; border-radius: 20px; padding: 28px; color: #5A3A46;">
          <h1 style="margin: 0 0 8px; color: #E8457E; font-size: 24px;">💖 She Said YES!</h1>
          <p style="margin: 0 0 18px; font-size: 15px;">
            <strong>{safe_name}</strong> just tapped the <strong>YES!</strong> button!
          </p>
          <div style="background: #FFFFFF; border: 1px solid #FFD6E4; border-radius: 14px; padding: 16px 20px;">
            <p style="margin: 6px 0; font-size: 14px;"><strong>🕒 Time (IST):</strong> {safe_ts}</p>
            <p style="margin: 6px 0; font-size: 14px;"><strong>🏃‍♀️ NO Button Dodges:</strong> {dodge_count}</p>
          </div>
        </div>
        """
        return subject, text_body, html_body

    subject = f'💌 {name} Shared Her Date Plan With You!'
    text_lines = [
        f'{name} tapped "Share Moment 💌" on the final screen!',
        '',
        f'Time (IST): {formatted_time}',
        f'Date Plan Vibe: {vibe or "Not selected yet"}',
        f'Preferred Time: {pref_time or "Flexible"}',
        f'NO Button Dodges: {dodge_count}',
    ]
    if ukhana1:
        text_lines.append(f'Marathi Ukhana: {ukhana1} / {ukhana2}')
    text_body = '\n'.join(text_lines)

    ukhana_block = (
        f"""<div style="background: #FFEAF2; border-radius: 14px; padding: 14px 18px; text-align: center; color: #E8457E; font-size: 15px; font-weight: 600;">
             <div>{safe_u1}</div>
             <div style="margin-top: 4px;">{safe_u2}</div>
           </div>"""
        if safe_u1
        else ''
    )

    html_body = f"""
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #FFF5F8; border: 1.5px solid #FFB3CC; border-radius: 20px; padding: 28px; color: #5A3A46;">
      <h1 style="margin: 0 0 8px; color: #E8457E; font-size: 24px;">💌 Moment Shared!</h1>
      <p style="margin: 0 0 20px; font-size: 15px;">
        <strong>{safe_name}</strong> shared her selected date plan with you:
      </p>
      <div style="background: #FFFFFF; border: 1px solid #FFD6E4; border-radius: 14px; padding: 16px 20px; margin-bottom: 16px;">
        <p style="margin: 6px 0; font-size: 14px;"><strong>🕒 Time (IST):</strong> {safe_ts}</p>
        <p style="margin: 6px 0; font-size: 14px;"><strong>🍽️ Date Vibe:</strong> {safe_vibe}</p>
        <p style="margin: 6px 0; font-size: 14px;"><strong>📅 Preferred Time:</strong> {safe_pref_time}</p>
        <p style="margin: 6px 0; font-size: 14px;"><strong>🏃‍♀️ NO Button Dodges:</strong> {dodge_count}</p>
      </div>
      {ukhana_block}
    </div>
    """
    return subject, text_body, html_body


def _send_email(event_type, payload):
    subject, text_body, html_body = _build_email(event_type, payload)

    fixed_recipient = os.getenv('ALERT_TO_EMAIL') or os.getenv('GMAIL_USER')
    resend_key = os.getenv('RESEND_API_KEY')

    if resend_key and fixed_recipient:
        from_email = os.getenv('RESEND_FROM_EMAIL', 'Proposal Alert <onboarding@resend.dev>')
        req = urllib.request.Request(
            'https://api.resend.com/emails',
            data=json.dumps({
                'from': from_email,
                'to': [fixed_recipient],
                'subject': subject,
                'text': text_body,
                'html': html_body,
            }).encode('utf-8'),
            headers={
                'Authorization': f'Bearer {resend_key}',
                'Content-Type': 'application/json',
            },
            method='POST',
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            if resp.status < 200 or resp.status >= 300:
                raise RuntimeError('Mail provider rejected request')
        return

    gmail_user = os.getenv('GMAIL_USER')
    gmail_pass = (os.getenv('GMAIL_APP_PASSWORD') or '').replace(' ', '')
    if not gmail_user or not gmail_pass or not fixed_recipient:
        raise RuntimeError('Mail configuration missing')

    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = f'Proposal Moment 💕 <{gmail_user}>'
    msg['To'] = fixed_recipient
    msg.set_content(text_body)
    msg.add_alternative(html_body, subtype='html')

    with smtplib.SMTP_SSL('smtp.gmail.com', 465, timeout=15) as smtp:
        smtp.login(gmail_user, gmail_pass)
        smtp.send_message(msg)


def _apply_cors(resp, allowed_origin):
    if allowed_origin:
        resp.headers['Access-Control-Allow-Origin'] = allowed_origin
        resp.headers['Vary'] = 'Origin'
        resp.headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
        resp.headers['Access-Control-Allow-Headers'] = 'Content-Type, Accept'
    return resp


@app.get('/health')
def health():
    return jsonify({'ok': True}), 200


@app.route('/api/share-moment', methods=['POST', 'OPTIONS'])
def share_moment():
    allowed_origin = _get_allowed_origin()

    if request.method == 'OPTIONS':
        resp = make_response('', 204 if allowed_origin else 403)
        return _apply_cors(resp, allowed_origin)

    if not allowed_origin:
        return jsonify({'ok': False}), 403

    payload = request.get_json(silent=True) or {}
    if not isinstance(payload, dict):
        resp = make_response(jsonify({'ok': False}), 400)
        return _apply_cors(resp, allowed_origin)

    event_type = 'yes' if payload.get('eventType') == 'yes' else 'share'
    lock_key = 'yes-alert-sent' if event_type == 'yes' else 'share-moment-sent'

    acquired = False
    try:
        acquired = _acquire_lock(lock_key)
        if not acquired:
            resp = make_response(jsonify({'ok': True}), 200)
            return _apply_cors(resp, allowed_origin)

        _send_email(event_type, payload)
        resp = make_response(jsonify({'ok': True}), 200)
        return _apply_cors(resp, allowed_origin)
    except Exception:
        if acquired:
            _release_lock(lock_key)
        resp = make_response(jsonify({'ok': False}), 500)
        return _apply_cors(resp, allowed_origin)


@app.errorhandler(413)
def payload_too_large(_err):
    resp = make_response(jsonify({'ok': False}), 413)
    return _apply_cors(resp, _get_allowed_origin())


@app.errorhandler(405)
def method_not_allowed(_err):
    resp = make_response(jsonify({'ok': False}), 405)
    return _apply_cors(resp, _get_allowed_origin())


if __name__ == '__main__':
    port = int(os.getenv('PORT', '5000'))
    app.run(host='0.0.0.0', port=port, debug=False)

