import nodemailer from 'nodemailer';

const MAX_BODY_BYTES = 8 * 1024;
const LOCK_TTL_SECONDS = 24 * 60 * 60; // 24 hours
const localFallbackLocks = new Set();

function sanitizePlain(value, maxLen = 120) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t\x00-\x1f\x7f]/g, ' ').trim().slice(0, maxLen);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getKvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

async function acquireLock(lockKey) {
  const kv = getKvConfig();
  if (!kv) {
    if (localFallbackLocks.has(lockKey)) return false;
    localFallbackLocks.add(lockKey);
    return true;
  }

  // Atomic SET key "1" NX EX 86400 via Upstash / Vercel KV REST API
  const res = await fetch(kv.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['SET', lockKey, '1', 'NX', 'EX', LOCK_TTL_SECONDS]),
  });

  if (!res.ok) {
    throw new Error('KV lock check failed');
  }

  const data = await res.json();
  return data?.result === 'OK';
}

async function releaseLock(lockKey) {
  const kv = getKvConfig();
  if (!kv) {
    localFallbackLocks.delete(lockKey);
    return;
  }

  try {
    await fetch(kv.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(['DEL', lockKey]),
    });
  } catch {
    // Best-effort cleanup if mail send failed
  }
}

function getAllowedRequestOrigin(req) {
  const originHeader = req.headers?.origin || '';
  const refererHeader = req.headers?.referer || '';
  const hostHeader = (req.headers?.['x-forwarded-host'] || req.headers?.host || '').split(',')[0].trim();

  const configured = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  let requestOrigin = '';
  try {
    if (originHeader) {
      requestOrigin = new URL(originHeader).origin.toLowerCase();
    } else if (refererHeader) {
      requestOrigin = new URL(refererHeader).origin.toLowerCase();
    }
  } catch {
    return null;
  }

  if (!requestOrigin) return null;

  if (configured.length > 0 && configured.includes(requestOrigin)) {
    return requestOrigin;
  }

  // Same-origin check works across Vercel production alias, custom domains, preview URLs, and localhost
  try {
    const reqHost = new URL(requestOrigin).host.toLowerCase();
    if (hostHeader && reqHost === hostHeader.toLowerCase()) {
      return requestOrigin;
    }
  } catch {
    return null;
  }

  return null;
}

function buildEmailPayload(eventType, payload = {}) {
  const name = sanitizePlain(payload.name, 40) || 'Vishakha';
  const vibe = sanitizePlain(payload.vibe, 80);
  const time = sanitizePlain(payload.time, 80);
  const ukhanaLine1 = sanitizePlain(payload.ukhanaLine1, 160);
  const ukhanaLine2 = sanitizePlain(payload.ukhanaLine2, 160);
  const dodgeCount = Number.isFinite(Number(payload.noDodgeCount))
    ? Math.max(0, Math.min(999, Math.floor(Number(payload.noDodgeCount))))
    : 0;

  const acceptedAt = payload.acceptedAt ? new Date(payload.acceptedAt) : new Date();
  const formattedTime = Number.isNaN(acceptedAt.getTime())
    ? new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    : acceptedAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  const safeNameHtml = escapeHtml(name);
  const safeVibeHtml = escapeHtml(vibe || 'Not selected yet');
  const safeTimeHtml = escapeHtml(time || 'Flexible');
  const safeTimeStampHtml = escapeHtml(formattedTime);
  const safeUkhana1Html = escapeHtml(ukhanaLine1);
  const safeUkhana2Html = escapeHtml(ukhanaLine2);

  if (eventType === 'yes') {
    const subject = `💖 ${name} Said YES!`;
    const textBody = [
      `${name} just tapped YES on your proposal page!`,
      '',
      `Time (IST): ${formattedTime}`,
      `NO Button Dodges: ${dodgeCount}`,
    ].join('\n');

    const htmlBody = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #FFF5F8; border: 1.5px solid #FFB3CC; border-radius: 20px; padding: 28px; color: #5A3A46;">
        <h1 style="margin: 0 0 8px; color: #E8457E; font-size: 24px;">💖 She Said YES!</h1>
        <p style="margin: 0 0 18px; font-size: 15px;">
          <strong>${safeNameHtml}</strong> just tapped the <strong>YES!</strong> button!
        </p>
        <div style="background: #FFFFFF; border: 1px solid #FFD6E4; border-radius: 14px; padding: 16px 20px;">
          <p style="margin: 6px 0; font-size: 14px;"><strong>🕒 Time (IST):</strong> ${safeTimeStampHtml}</p>
          <p style="margin: 6px 0; font-size: 14px;"><strong>🏃‍♀️ NO Button Dodges:</strong> ${dodgeCount}</p>
        </div>
      </div>
    `;

    return { subject, textBody, htmlBody };
  }

  const subject = `💌 ${name} Shared Her Date Plan With You!`;
  const textBody = [
    `${name} tapped "Share Moment 💌" on the final screen!`,
    '',
    `Time (IST): ${formattedTime}`,
    `Date Plan Vibe: ${vibe || 'Not selected yet'}`,
    `Preferred Time: ${time || 'Flexible'}`,
    `NO Button Dodges: ${dodgeCount}`,
    ukhanaLine1 ? `Marathi Ukhana: ${ukhanaLine1} / ${ukhanaLine2}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const htmlBody = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #FFF5F8; border: 1.5px solid #FFB3CC; border-radius: 20px; padding: 28px; color: #5A3A46;">
      <h1 style="margin: 0 0 8px; color: #E8457E; font-size: 24px;">💌 Moment Shared!</h1>
      <p style="margin: 0 0 20px; font-size: 15px;">
        <strong>${safeNameHtml}</strong> shared her selected date plan with you:
      </p>
      <div style="background: #FFFFFF; border: 1px solid #FFD6E4; border-radius: 14px; padding: 16px 20px; margin-bottom: 16px;">
        <p style="margin: 6px 0; font-size: 14px;"><strong>🕒 Time (IST):</strong> ${safeTimeStampHtml}</p>
        <p style="margin: 6px 0; font-size: 14px;"><strong>🍽️ Date Vibe:</strong> ${safeVibeHtml}</p>
        <p style="margin: 6px 0; font-size: 14px;"><strong>📅 Preferred Time:</strong> ${safeTimeHtml}</p>
        <p style="margin: 6px 0; font-size: 14px;"><strong>🏃‍♀️ NO Button Dodges:</strong> ${dodgeCount}</p>
      </div>
      ${
        safeUkhana1Html
          ? `<div style="background: #FFEAF2; border-radius: 14px; padding: 14px 18px; text-align: center; color: #E8457E; font-size: 15px; font-weight: 600;">
               <div>${safeUkhana1Html}</div>
               <div style="margin-top: 4px;">${safeUkhana2Html}</div>
             </div>`
          : ''
      }
    </div>
  `;

  return { subject, textBody, htmlBody };
}

export async function sendMomentEmail(eventType, payload = {}) {
  const { subject, textBody, htmlBody } = buildEmailPayload(eventType, payload);

  const fixedRecipient = process.env.ALERT_TO_EMAIL || process.env.GMAIL_USER;
  const resendApiKey = process.env.RESEND_API_KEY;

  if (resendApiKey && fixedRecipient) {
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'Proposal Alert <onboarding@resend.dev>';
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [fixedRecipient],
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!resp.ok) {
      throw new Error('Mail provider rejected request');
    }
    return;
  }

  const gmailUser = process.env.GMAIL_USER;
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');

  if (!gmailUser || !gmailPass || !fixedRecipient) {
    throw new Error('Mail configuration missing');
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: gmailUser,
      pass: gmailPass,
    },
  });

  await transporter.sendMail({
    from: `"Proposal Moment 💕" <${gmailUser}>`,
    to: fixedRecipient,
    subject,
    text: textBody,
    html: htmlBody,
  });
}

async function readBoundedBody(req) {
  if (req.body && typeof req.body === 'object') {
    const size = Buffer.byteLength(JSON.stringify(req.body), 'utf8');
    if (size > MAX_BODY_BYTES) throw new Error('Payload too large');
    return req.body;
  }

  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      throw new Error('Payload too large');
    }
    return req.body ? JSON.parse(req.body) : {};
  }

  const raw = await new Promise((resolve, reject) => {
    let data = '';
    let bytes = 0;
    req.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      data += chunk;
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });

  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  const allowedOrigin = getAllowedRequestOrigin(req);
  if (allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  }

  if (req.method === 'OPTIONS') {
    res.statusCode = allowedOrigin ? 204 : 403;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false }));
    return;
  }

  if (!allowedOrigin) {
    res.statusCode = 403;
    res.end(JSON.stringify({ ok: false }));
    return;
  }

  const contentLength = Number(req.headers?.['content-length'] || 0);
  if (contentLength > MAX_BODY_BYTES) {
    res.statusCode = 413;
    res.end(JSON.stringify({ ok: false }));
    return;
  }

  let lockKey = null;
  let acquired = false;

  try {
    const body = await readBoundedBody(req);
    const eventType = body.eventType === 'yes' ? 'yes' : 'share';
    lockKey = eventType === 'yes' ? 'yes-alert-sent' : 'share-moment-sent';

    // Atomic global lock: SET key "1" NX EX 86400
    acquired = await acquireLock(lockKey);
    if (!acquired) {
      // Already sent; return plain success and send nothing
      res.statusCode = 200;
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    await sendMomentEmail(eventType, body);

    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true }));
  } catch (err) {
    console.error('[share-moment]', err?.message || 'Request failed');
    // Delete the lock if sending failed so a genuine retry can succeed
    if (acquired && lockKey) {
      await releaseLock(lockKey);
    }
    res.statusCode = err?.message === 'Payload too large' ? 413 : 500;
    res.end(JSON.stringify({ ok: false }));
  }
}
