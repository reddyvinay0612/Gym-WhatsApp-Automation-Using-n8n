import { useState } from 'react';
import { UserCheck, RefreshCw, Ban, UserPlus, ExternalLink } from 'lucide-react';
import { addDays, normalizePhone } from '../utils/gymLogic';

export default function FrontDeskView({
  members,
  plans,
  settings,
  todayISO,
  onAddMember,
  onCheckin,
  onRenew,
  onOptOut,
}) {
  // Check-in state (Gym 2)
  const [checkinPhone, setCheckinPhone] = useState('');
  const [checkinResult, setCheckinResult] = useState(null);

  // Renewal state (Gym 3)
  const [renewPhone, setRenewPhone] = useState('');
  const [renewPlan, setRenewPlan] = useState(plans[0]?.plan || 'Monthly');
  const [renewAmount, setRenewAmount] = useState('');

  // Opt-out state (Gym 7)
  const [optOutPhone, setOptOutPhone] = useState('');

  // Quick Add state (Gym 1)
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPlan, setNewPlan] = useState(plans[0]?.plan || 'Monthly');
  const [newConsent, setNewConsent] = useState(true);

  const renewNorm = normalizePhone(renewPhone);
  const renewMember = renewNorm ? members.find((m) => m.phone === renewNorm) : null;
  const selectedPlanObj = plans.find((p) => p.plan === renewPlan);
  const previewNewExpiry =
    renewMember && selectedPlanObj
      ? addDays(
          renewMember.expiry_date > todayISO ? renewMember.expiry_date : todayISO,
          Number(selectedPlanObj.days)
        )
      : null;

  function handleCheckin(e) {
    e.preventDefault();
    const res = onCheckin(checkinPhone);
    if (res) {
      setCheckinResult(res);
      setCheckinPhone('');
    }
  }

  function handleRenew(e) {
    e.preventDefault();
    const ok = onRenew({ phone: renewPhone, plan: renewPlan, amount: renewAmount });
    if (ok) {
      setRenewPhone('');
      setRenewAmount('');
    }
  }

  function handleOptOut(e) {
    e.preventDefault();
    const ok = onOptOut(optOutPhone);
    if (ok) setOptOutPhone('');
  }

  function handleQuickAdd(e) {
    e.preventDefault();
    const ok = onAddMember({
      name: newName,
      phone: newPhone,
      plan: newPlan,
      startDate: '',
      fee: '',
      consent: newConsent,
    });
    if (ok) {
      setNewName('');
      setNewPhone('');
      setNewConsent(true);
    }
  }

  return (
    <div className="grid-2">
      {/* Gym 2: Front Desk Check-in */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <UserCheck size={18} color="#22d3ee" />
            Gym 2: Front Desk Check-in
          </div>
          <a
            href={`${settings.n8n_url}/form/gym-checkin`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-sm"
          >
            n8n Form <ExternalLink size={12} />
          </a>
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 14 }}>
          Enter member&apos;s mobile number when they walk in. Logs timestamp to Attendance &amp; alerts if expired.
        </p>
        <form onSubmit={handleCheckin}>
          <div className="field">
            <label>Mobile Number</label>
            <input
              className="input"
              placeholder="98765 43210"
              required
              value={checkinPhone}
              onChange={(e) => setCheckinPhone(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Log Attendance
          </button>
        </form>
        {checkinResult && (
          <div
            style={{
              marginTop: 14,
              padding: 12,
              borderRadius: 10,
              background: checkinResult.expired ? 'var(--accent-rose-soft)' : 'var(--accent-green-soft)',
              color: checkinResult.expired ? '#fb7185' : '#34d399',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {checkinResult.expired
              ? `⚠️ Attendance logged — ${checkinResult.name}'s membership expired on ${checkinResult.expiry_date}. Ask to renew!`
              : `✅ Welcome ${checkinResult.name}! Attendance logged at ${checkinResult.time}.`}
          </div>
        )}
      </div>

      {/* Gym 3: Renewal Paid */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <RefreshCw size={18} color="#fbbf24" />
            Gym 3: Renewal Paid
          </div>
          <a
            href={`${settings.n8n_url}/form/gym-renewal-paid`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-sm"
          >
            n8n Form <ExternalLink size={12} />
          </a>
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 14 }}>
          Early renewals extend from current expiry (zero days lost). Expired members start from today.
        </p>
        <form onSubmit={handleRenew}>
          <div className="field">
            <label>Mobile Number</label>
            <input
              className="input"
              placeholder="98765 43210"
              required
              value={renewPhone}
              onChange={(e) => setRenewPhone(e.target.value)}
            />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Plan</label>
              <select className="select" value={renewPlan} onChange={(e) => setRenewPlan(e.target.value)}>
                {plans.map((p) => (
                  <option key={p.plan} value={p.plan}>
                    {p.plan} (₹{p.fee})
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Amount Paid (optional)</label>
              <input
                className="input"
                placeholder={selectedPlanObj?.fee || '1500'}
                value={renewAmount}
                onChange={(e) => setRenewAmount(e.target.value)}
              />
            </div>
          </div>
          {renewMember && previewNewExpiry && (
            <div
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                background: 'var(--bg-input)',
                border: '1px solid var(--border)',
                fontSize: 12,
                marginBottom: 12,
                color: 'var(--text-secondary)',
              }}
            >
              <strong>{renewMember.name}</strong> · Current expiry: {renewMember.expiry_date} →{' '}
              <strong style={{ color: '#34d399' }}>New: {previewNewExpiry}</strong>
            </div>
          )}
          <button type="submit" className="btn btn-amber" style={{ width: '100%' }}>
            Record Payment &amp; Extend
          </button>
        </form>
      </div>

      {/* Gym 1: Quick New Member */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <UserPlus size={18} color="#34d399" />
            Gym 1: Quick New Member
          </div>
          <a
            href={`${settings.n8n_url}/form/gym-new-member`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-sm"
          >
            n8n Form <ExternalLink size={12} />
          </a>
        </div>
        <form onSubmit={handleQuickAdd}>
          <div className="grid-2">
            <div className="field">
              <label>Member Name</label>
              <input
                className="input"
                required
                placeholder="Full name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Mobile Number</label>
              <input
                className="input"
                required
                placeholder="98765 43210"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label>Plan</label>
            <select className="select" value={newPlan} onChange={(e) => setNewPlan(e.target.value)}>
              {plans.map((p) => (
                <option key={p.plan} value={p.plan}>
                  {p.plan} ({p.days} days · ₹{p.fee})
                </option>
              ))}
            </select>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 14, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={newConsent}
              onChange={(e) => setNewConsent(e.target.checked)}
            />
            WhatsApp renewal &amp; check-in consent
          </label>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Save Member
          </button>
        </form>
      </div>

      {/* Gym 7: Member Opt-Out */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <Ban size={18} color="#fb7185" />
            Gym 7: Member Opt-Out
          </div>
          <a
            href={`${settings.n8n_url}/form/gym-stop`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-sm"
          >
            n8n Form <ExternalLink size={12} />
          </a>
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 14 }}>
          Stops all automated WhatsApp messages (renewals, check-ins, absence nudges) for this number immediately.
        </p>
        <form onSubmit={handleOptOut}>
          <div className="field">
            <label>Mobile Number</label>
            <input
              className="input"
              required
              placeholder="98765 43210"
              value={optOutPhone}
              onChange={(e) => setOptOutPhone(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-rose" style={{ width: '100%' }}>
            Unsubscribe Member from WhatsApp
          </button>
        </form>
      </div>
    </div>
  );
}
