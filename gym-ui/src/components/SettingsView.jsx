import { useState } from 'react';
import { Settings as SettingsIcon, Save, RotateCcw, Trash2, ExternalLink, Shield } from 'lucide-react';
import { safeHref } from '../utils/gymLogic';

export default function SettingsView({
  settings,
  plans,
  hasAdminPin,
  onSaveSettings,
  onSetAdminPin,
  onResetDemo,
  onClearData,
}) {
  const [form, setForm] = useState(settings);
  const [pin, setPin] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    onSaveSettings(form);
  }

  return (
    <div className="grid-2">
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <SettingsIcon size={18} color="#34d399" />
            Gym &amp; Automation Settings
          </div>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="field">
              <label>Gym Name (shown in all WhatsApp msgs)</label>
              <input
                className="input"
                value={form.gym_name}
                onChange={(e) => setForm({ ...form, gym_name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Send Mode</label>
              <select
                className="select"
                value={form.send_mode}
                onChange={(e) => setForm({ ...form, send_mode: e.target.value })}
              >
                <option value="lite">Lite Mode (Free wa.me links)</option>
                <option value="api">API Mode (Meta WhatsApp Cloud)</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label>Owner Email (Nightly report &amp; Error alerts)</label>
            <input
              className="input"
              value={form.owner_email}
              onChange={(e) => setForm({ ...form, owner_email: e.target.value })}
            />
          </div>

          <div className="grid-2">
            <div className="field">
              <label>UPI ID (used if Payment Link blank)</label>
              <input
                className="input"
                value={form.upi_id}
                onChange={(e) => setForm({ ...form, upi_id: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Payment Link (Razorpay / etc.)</label>
              <input
                className="input"
                placeholder="https://rzp.io/l/..."
                value={form.payment_link}
                onChange={(e) => setForm({ ...form, payment_link: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label>Opt-Out Form URL (Gym 7)</label>
            <input
              className="input mono"
              value={form.optout_form_url}
              onChange={(e) => setForm({ ...form, optout_form_url: e.target.value })}
            />
          </div>

          <div className="grid-2">
            <div className="field">
              <label>n8n Base URL</label>
              <input
                className="input mono"
                value={form.n8n_url}
                onChange={(e) => setForm({ ...form, n8n_url: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Google Sheet URL</label>
              <input
                className="input mono"
                value={form.sheet_url}
                onChange={(e) => setForm({ ...form, sheet_url: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <Save size={15} /> Save Settings
          </button>
        </form>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Membership Plans (Plans Tab)</div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Plan</th>
                  <th>Duration</th>
                  <th>Fee</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((p) => (
                  <tr key={p.plan}>
                    <td style={{ fontWeight: 700 }}>{p.plan}</td>
                    <td>{p.days} days</td>
                    <td className="mono">₹{p.fee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Workspace &amp; Live Links</div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
            <a href={safeHref(settings.n8n_url)} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
              Open n8n Editor <ExternalLink size={13} />
            </a>
            <a href={safeHref(settings.sheet_url)} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
              Open Main Google Sheet <ExternalLink size={13} />
            </a>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-sm" onClick={onResetDemo}>
              <RotateCcw size={13} /> Load Sample Demo Data
            </button>
            <button className="btn btn-sm btn-rose" onClick={onClearData}>
              <Trash2 size={13} /> Clear All Local Data
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <Shield size={18} color="#fbbf24" />
              Owner Admin Lock (SHA-256)
            </div>
            <span className={`badge ${hasAdminPin ? 'green' : 'muted'}`}>
              {hasAdminPin ? 'PIN Active' : 'Unlocked'}
            </span>
          </div>
          <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 12 }}>
            Protect Owner Report &amp; Settings tabs from front-desk staff. Stored locally as a SHA-256 hash.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pin.length < 4) return;
              onSetAdminPin(pin);
              setPin('');
            }}
            style={{ display: 'flex', gap: 8 }}
          >
            <input
              type="password"
              className="input"
              placeholder="Set 4+ digit PIN"
              minLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Set PIN
            </button>
            {hasAdminPin && (
              <button type="button" className="btn btn-rose btn-sm" onClick={() => onSetAdminPin('')}>
                Remove
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
