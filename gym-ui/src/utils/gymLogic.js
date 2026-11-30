// Exact business logic mirrored from the 7 n8n Gym Kit 2026 workflows.
// Dates are "YYYY-MM-DD" in Asia/Kolkata (IST), times "HH:MM".

export const TZ = 'Asia/Kolkata';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const RENEWAL_DAYS_BEFORE = 3;
export const ABSENT_DAYS = 7;
export const CHECKIN_DAYS = [1, 7, 21];
export const CHECKIN_CATCHUP_DAYS = 2;

export const DEFAULT_SHEET_URL =
  import.meta.env.VITE_SHEET_URL || 'https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit';

export const DEFAULT_N8N_URL = import.meta.env.VITE_N8N_URL || 'http://localhost:5678';

export function sanitizeText(raw, maxLen = 120) {
  return String(raw == null ? '' : raw)
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function isSafeUrl(raw) {
  const val = String(raw || '').trim();
  if (!val) return false;
  try {
    const u = new URL(val);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function safeHref(raw, fallback = '#') {
  return isSafeUrl(raw) ? String(raw).trim() : fallback;
}

export async function sha256Hex(text) {
  const data = new TextEncoder().encode(String(text));
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function createRateLimiter(maxCalls = 15, windowMs = 30000) {
  const timestamps = [];
  return () => {
    const now = Date.now();
    while (timestamps.length && now - timestamps[0] > windowMs) {
      timestamps.shift();
    }
    if (timestamps.length >= maxCalls) return false;
    timestamps.push(now);
    return true;
  };
}

export const N8N_WORKFLOWS = [
  { id: 'gymKit01NewMember', code: 'Gym 1', name: 'New Member', path: '/form/gym-new-member', type: 'Form Trigger', desc: 'Adds or updates members & calculates expiry' },
  { id: 'gymKit02Checkin', code: 'Gym 2', name: 'Front Desk Check-in', path: '/form/gym-checkin', type: 'Form Trigger', desc: 'Logs attendance & warns if expired' },
  { id: 'gymKit03RenewalPaid', code: 'Gym 3', name: 'Renewal Paid', path: '/form/gym-renewal-paid', type: 'Form Trigger', desc: 'Logs payment & extends expiry seamlessly' },
  { id: 'gymKit04DailyMessages', code: 'Gym 4', name: 'Daily Messages', path: null, type: 'Schedule 19:00 IST', desc: 'Generates Renewal, Check-in & 7-day Absent WA links' },
  { id: 'gymKit05OwnerSummary', code: 'Gym 5', name: 'Owner Nightly List', path: null, type: 'Schedule 21:00 IST', desc: 'Emails daily report + tap-to-send WA links' },
  { id: 'gymKit06Error', code: 'Gym 6', name: 'Error Alert', path: null, type: 'Error Trigger', desc: 'Instant email alert if any workflow fails' },
  { id: 'gymKit07OptOut', code: 'Gym 7', name: 'Member Opt-Out', path: '/form/gym-stop', type: 'Form Trigger', desc: 'Public form to unsubscribe from WhatsApp updates' },
];

export const DEFAULT_PLANS = [
  { plan: 'Monthly', days: 30, fee: 1500 },
  { plan: 'Quarterly', days: 90, fee: 4000 },
  { plan: 'Half-yearly', days: 180, fee: 7500 },
  { plan: 'Yearly', days: 365, fee: 13000 },
];

export const DEFAULT_SETTINGS = {
  send_mode: import.meta.env.VITE_SEND_MODE || 'lite',
  gym_name: import.meta.env.VITE_GYM_NAME || 'Fitness Hub',
  owner_email: import.meta.env.VITE_OWNER_EMAIL || 'owner@example.com',
  payment_link: import.meta.env.VITE_PAYMENT_LINK || '',
  upi_id: import.meta.env.VITE_UPI_ID || 'yourgym@upi',
  optout_form_url: import.meta.env.VITE_OPTOUT_URL || 'http://localhost:5678/form/gym-stop',
  n8n_url: DEFAULT_N8N_URL,
  sheet_url: DEFAULT_SHEET_URL,
};

export function normalizePhone(raw) {
  let d = String(raw == null ? '' : raw).replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.length === 13 && d.startsWith('910')) d = '91' + d.slice(3);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length !== 10 || !/^[6-9]/.test(d)) return null;
  return '91' + d;
}

export function istParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (t) => parts.find((p) => p.type === t).value;
  return { y: get('year'), m: get('month'), d: get('day'), hh: get('hour'), mm: get('minute'), ss: get('second') };
}

export function todayIST(now = new Date()) {
  const p = istParts(now);
  return `${p.y}-${p.m}-${p.d}`;
}

export function timeIST(now = new Date()) {
  const p = istParts(now);
  return `${p.hh}:${p.mm}`;
}

export function addDays(iso, days) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return t.toISOString().slice(0, 10);
}

export function daysBetween(fromISO, toISO) {
  const ms = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((ms(toISO) - ms(fromISO)) / 86400000);
}

export function dateLabel(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return '—';
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

export function makeMemberId(now, phone) {
  const p = istParts(now);
  const rand = Math.random().toString(36).slice(2, 4).padEnd(2, '0');
  return `M-${p.y}${p.m}${p.d}${p.hh}${p.mm}${p.ss}${rand}-${String(phone).slice(-4)}`;
}

export function canMessage(member) {
  return (
    Boolean(member) &&
    String(member.consent_reminders || '').trim().toLowerCase() === 'yes' &&
    !String(member.opted_out_date || '').trim()
  );
}

export function buildWaLink(phone, text) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

function payLine(ctx) {
  return ctx.payment_link ? `Renewal yahan karein: ${ctx.payment_link}` : `Renewal ke liye UPI: ${ctx.upi_id}`;
}

export function renderMessage(kind, ctx) {
  const stop = `Messages band karne ke liye: ${ctx.optout_url}`;
  const body = {
    renewal: `Namaste ${ctx.name} ji, ${ctx.gym_name} mein aapki membership ${dateLabel(ctx.expiry_date)} ko khatam ho rahi hai. ${payLine(ctx)}\nDhanyavaad.`,
    absent: `Namaste ${ctx.name} ji, ${ctx.gym_name} mein aapko kuch din se nahi dekha. Sab theek hai? Aapka routine wapas shuru karne mein trainer madad karenge.`,
    checkin_1: `Namaste ${ctx.name} ji, ${ctx.gym_name} mein aapka pehla din kaisa raha? Koi sawaal ho to reception par poochhein.`,
    checkin_7: `Namaste ${ctx.name} ji, ${ctx.gym_name} mein aapka pehla hafta poora hua. Routine kaisa chal raha hai? Trainer se plan check karwa lein.`,
    checkin_21: `Namaste ${ctx.name} ji, ${ctx.gym_name} mein aapke 3 hafte poore hue. Bahut badhiya! Apna progress trainer ke saath dekh lein.`,
  }[kind];
  if (!body) throw new Error(`Unknown message kind: ${kind}`);
  return `${body}\n${stop}`;
}

export function lastSeen(member, attendance) {
  const phone = normalizePhone(member.phone) || member.phone;
  const id = String(member.member_id || '').trim();
  let last = '';
  for (const a of attendance || []) {
    if (!a.date) continue;
    if (String(a.member_id || '').trim() === id || (normalizePhone(a.phone) || a.phone) === phone) {
      if (a.date > last) last = a.date;
    }
  }
  return last;
}

export function selectRenewals(members, todayISO, daysBefore = RENEWAL_DAYS_BEFORE) {
  return (members || []).filter((r) => {
    const exp = r.expiry_date;
    if (!exp || !canMessage(r)) return false;
    const left = daysBetween(todayISO, exp);
    return left >= 0 && left <= daysBefore && r.renewal_sent_for !== exp;
  });
}

export function selectCheckins(members, todayISO) {
  const out = [];
  for (const r of members || []) {
    const joined = r.joined_date;
    if (!joined || !canMessage(r)) continue;
    const done = String(r.checkins_sent || '')
      .split(',')
      .map((x) => Number(x.trim()))
      .filter((n) => n > 0);
    const since = daysBetween(joined, todayISO);
    const day = CHECKIN_DAYS.find((n) => !done.includes(n) && since >= n && since <= n + CHECKIN_CATCHUP_DAYS);
    if (day) out.push({ member: r, day });
  }
  return out;
}

export function selectAbsent(members, attendance, todayISO, days = ABSENT_DAYS) {
  const cutoff = addDays(todayISO, -days);
  return (members || []).filter((r) => {
    if (!canMessage(r) || r.expiry_date < todayISO) return false;
    const seen = lastSeen(r, attendance) || r.joined_date;
    if (!seen || seen > cutoff) return false;
    const nudged = r.last_nudge_date;
    return !nudged || nudged < seen;
  });
}

export function computeDailyJobs(members, attendance, settings, todayISO) {
  const picked = new Map();
  for (const r of selectRenewals(members, todayISO)) {
    picked.set(r.member_id, { member: r, kind: 'renewal' });
  }
  for (const c of selectCheckins(members, todayISO)) {
    if (!picked.has(c.member.member_id)) {
      picked.set(c.member.member_id, { member: c.member, kind: `checkin_${c.day}`, day: c.day });
    }
  }
  for (const r of selectAbsent(members, attendance, todayISO)) {
    if (!picked.has(r.member_id)) {
      picked.set(r.member_id, { member: r, kind: 'absent' });
    }
  }

  return [...picked.values()].map(({ member: r, kind, day }) => {
    const phone = normalizePhone(r.phone) || r.phone;
    const ctx = {
      gym_name: settings.gym_name || 'Fitness Hub',
      name: r.name,
      expiry_date: r.expiry_date,
      plan: r.plan,
      fee: r.fee,
      payment_link: settings.payment_link,
      upi_id: settings.upi_id,
      optout_url: settings.optout_form_url,
    };
    const message = renderMessage(kind, ctx);
    const wa_link = buildWaLink(phone, message);
    const existingCheckins = String(r.checkins_sent || '')
      .split(',')
      .map((x) => Number(x.trim()))
      .filter((n) => n > 0);
    return {
      member_id: r.member_id,
      phone,
      name: r.name,
      kind,
      day,
      message,
      wa_link,
      sendlist_row: { date: todayISO, member_id: r.member_id, name: r.name, phone, type: kind, message, wa_link },
      mark: {
        renewal_sent_for: kind === 'renewal' ? r.expiry_date : r.renewal_sent_for || '',
        last_nudge_date: kind === 'absent' ? todayISO : r.last_nudge_date || '',
        checkins_sent: day ? [...existingCheckins, day].sort((a, b) => a - b).join(',') : r.checkins_sent || '',
      },
    };
  });
}

export function buildOwnerSummary(members, attendance, sendList, todayISO) {
  const weekEnd = addDays(todayISO, 7);
  const monthAgo = addDays(todayISO, -30);

  const renewingThisWeek = members
    .filter((r) => r.expiry_date >= todayISO && r.expiry_date <= weekEnd)
    .sort((a, b) => a.expiry_date.localeCompare(b.expiry_date));

  const expiredUnrenewed = members.filter(
    (r) => r.expiry_date && r.expiry_date < todayISO && r.expiry_date >= monthAgo
  );

  const absent7Plus = selectAbsent(
    members.map((r) => ({ ...r, consent_reminders: 'Yes', opted_out_date: '', last_nudge_date: '' })),
    attendance,
    todayISO
  );

  const todayVisits = attendance.filter((a) => a.date === todayISO);
  const recentSends = sendList
    .filter((s) => s.date >= addDays(todayISO, -2) && s.date <= todayISO)
    .sort((a, b) => b.date.localeCompare(a.date));

  return { renewingThisWeek, expiredUnrenewed, absent7Plus, todayVisits, recentSends };
}

export function getMemberStatus(member, todayISO) {
  if (member.opted_out_date || String(member.consent_reminders || '').toLowerCase() !== 'yes') {
    if (member.expiry_date < todayISO) return 'expired';
    return 'opted_out';
  }
  if (member.expiry_date < todayISO) return 'expired';
  const left = daysBetween(todayISO, member.expiry_date);
  if (left <= 7) return 'expiring';
  return 'active';
}

export function createSeedData() {
  const today = todayIST();
  const members = [
    {
      member_id: 'M-202611301337586k-1111',
      name: 'Vikram Patel',
      phone: '919000011111',
      plan: 'Monthly',
      fee: '1500',
      start_date: addDays(today, -28),
      expiry_date: addDays(today, 2),
      joined_date: addDays(today, -28),
      consent_reminders: 'Yes',
      opted_out_date: '',
      renewal_sent_for: addDays(today, 2),
      last_nudge_date: '',
      checkins_sent: '1,7,21',
    },
    {
      member_id: 'M-20261103091522ab-4321',
      name: 'Rohit Sharma',
      phone: '919876543210',
      plan: 'Monthly',
      fee: '1500',
      start_date: addDays(today, -29),
      expiry_date: addDays(today, 1),
      joined_date: addDays(today, -29),
      consent_reminders: 'Yes',
      opted_out_date: '',
      renewal_sent_for: '',
      last_nudge_date: '',
      checkins_sent: '1,7,21',
    },
    {
      member_id: 'M-20261129101200cd-8812',
      name: 'Ananya Verma',
      phone: '919811223344',
      plan: 'Quarterly',
      fee: '4000',
      start_date: addDays(today, -1),
      expiry_date: addDays(today, 89),
      joined_date: addDays(today, -1),
      consent_reminders: 'Yes',
      opted_out_date: '',
      renewal_sent_for: '',
      last_nudge_date: '',
      checkins_sent: '',
    },
    {
      member_id: 'M-20261110183000ef-5541',
      name: 'Arjun Mehta',
      phone: '919988776655',
      plan: 'Half-yearly',
      fee: '7500',
      start_date: addDays(today, -20),
      expiry_date: addDays(today, 160),
      joined_date: addDays(today, -20),
      consent_reminders: 'Yes',
      opted_out_date: '',
      renewal_sent_for: '',
      last_nudge_date: '',
      checkins_sent: '1,7',
    },
    {
      member_id: 'M-20261025074500gh-1190',
      name: 'Priya Nair',
      phone: '919765432109',
      plan: 'Monthly',
      fee: '1500',
      start_date: addDays(today, -35),
      expiry_date: addDays(today, -5),
      joined_date: addDays(today, -35),
      consent_reminders: 'Yes',
      opted_out_date: '',
      renewal_sent_for: addDays(today, -5),
      last_nudge_date: '',
      checkins_sent: '1,7,21',
    },
    {
      member_id: 'M-20261123162000ij-3302',
      name: 'Karan Singh',
      phone: '919123456789',
      plan: 'Yearly',
      fee: '13000',
      start_date: addDays(today, -7),
      expiry_date: addDays(today, 358),
      joined_date: addDays(today, -7),
      consent_reminders: 'Yes',
      opted_out_date: '',
      renewal_sent_for: '',
      last_nudge_date: '',
      checkins_sent: '1',
    },
  ];

  const attendance = [
    { date: today, time: '07:15', member_id: 'M-202611301337586k-1111', name: 'Vikram Patel', phone: '919000011111' },
    { date: today, time: '08:05', member_id: 'M-20261129101200cd-8812', name: 'Ananya Verma', phone: '919811223344' },
    { date: addDays(today, -9), time: '18:40', member_id: 'M-20261110183000ef-5541', name: 'Arjun Mehta', phone: '919988776655' },
  ];

  const payments = [
    {
      date: addDays(today, -28),
      member_id: 'M-202611301337586k-1111',
      name: 'Vikram Patel',
      phone: '919000011111',
      plan: 'Monthly',
      amount: '1500',
      old_expiry: '',
      new_expiry: addDays(today, 2),
    },
    {
      date: addDays(today, -7),
      member_id: 'M-20261123162000ij-3302',
      name: 'Karan Singh',
      phone: '919123456789',
      plan: 'Yearly',
      amount: '13000',
      old_expiry: '',
      new_expiry: addDays(today, 358),
    },
  ];

  const demoMsg = renderMessage('renewal', {
    gym_name: DEFAULT_SETTINGS.gym_name,
    name: 'Vikram Patel',
    expiry_date: addDays(today, 2),
    upi_id: DEFAULT_SETTINGS.upi_id,
    payment_link: DEFAULT_SETTINGS.payment_link,
    optout_url: DEFAULT_SETTINGS.optout_form_url,
  });

  const sendList = [
    {
      date: today,
      member_id: 'M-202611301337586k-1111',
      name: 'Vikram Patel',
      phone: '919000011111',
      type: 'renewal',
      message: demoMsg,
      wa_link: buildWaLink('919000011111', demoMsg),
    },
  ];

  return { members, attendance, payments, sendList };
}
