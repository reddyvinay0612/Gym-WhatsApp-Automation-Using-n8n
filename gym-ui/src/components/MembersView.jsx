import { useState } from 'react';
import { Search, UserPlus, CheckCircle, RefreshCw, Ban, X } from 'lucide-react';
import { dateLabel, getMemberStatus } from '../utils/gymLogic';

export default function MembersView({
  members,
  plans,
  todayISO,
  onAddMember,
  onCheckin,
  onOpenRenew,
  onOptOut,
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [plan, setPlan] = useState(plans[0]?.plan || 'Monthly');
  const [startDate, setStartDate] = useState('');
  const [fee, setFee] = useState('');
  const [consent, setConsent] = useState(true);

  const filtered = members.filter((m) => {
    const matchesQuery =
      m.name.toLowerCase().includes(query.toLowerCase()) ||
      m.phone.includes(query) ||
      m.member_id.toLowerCase().includes(query.toLowerCase());
    if (!matchesQuery) return false;
    if (filter === 'all') return true;
    return getMemberStatus(m, todayISO) === filter;
  });

  function handleSubmit(e) {
    e.preventDefault();
    const ok = onAddMember({ name, phone, plan, startDate, fee, consent });
    if (ok) {
      setName('');
      setPhone('');
      setStartDate('');
      setFee('');
      setConsent(true);
      setShowAdd(false);
    }
  }

  return (
    <div className="panel">
      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            className="input"
            placeholder="Search by name, phone, or ID..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="filter-tabs">
          {[
            ['all', `All (${members.length})`],
            ['active', 'Active'],
            ['expiring', 'Expiring ≤7d'],
            ['expired', 'Expired'],
            ['opted_out', 'Opted Out'],
          ].map(([key, label]) => (
            <button
              key={key}
              className={`filter-tab ${filter === key ? 'active' : ''}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <UserPlus size={16} /> Add Member
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Member</th>
              <th>Phone</th>
              <th>Plan / Fee</th>
              <th>Start → Expiry</th>
              <th>Status</th>
              <th>Tracking (Auto)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>
                  No members match this filter.
                </td>
              </tr>
            ) : (
              filtered.map((m) => {
                const status = getMemberStatus(m, todayISO);
                return (
                  <tr key={m.member_id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{m.name}</div>
                      <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {m.member_id}
                      </div>
                    </td>
                    <td className="mono">{m.phone}</td>
                    <td>
                      <div>{m.plan}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>₹{m.fee}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: 12.5 }}>
                        {dateLabel(m.start_date)} → <strong>{dateLabel(m.expiry_date)}</strong>
                      </div>
                      <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {m.expiry_date}
                      </div>
                    </td>
                    <td>
                      {status === 'active' && <span className="badge green">Active</span>}
                      {status === 'expiring' && <span className="badge amber">Expiring Soon</span>}
                      {status === 'expired' && <span className="badge rose">Expired</span>}
                      {status === 'opted_out' && <span className="badge muted">Opted Out</span>}
                    </td>
                    <td style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                      <div>WA Consent: <strong>{m.consent_reminders}</strong></div>
                      <div>Renewal Sent: {m.renewal_sent_for || '—'}</div>
                      <div>Check-ins: {m.checkins_sent || '—'}</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          className="btn btn-sm"
                          title="Log Attendance (Gym 2)"
                          onClick={() => onCheckin(m.phone)}
                        >
                          <CheckCircle size={13} /> Check-in
                        </button>
                        <button
                          className="btn btn-sm btn-amber"
                          title="Renew Plan (Gym 3)"
                          onClick={() => onOpenRenew(m)}
                        >
                          <RefreshCw size={13} /> Renew
                        </button>
                        {m.consent_reminders === 'Yes' && !m.opted_out_date && (
                          <button
                            className="btn btn-sm btn-rose"
                            title="Opt Out (Gym 7)"
                            onClick={() => onOptOut(m.phone)}
                          >
                            <Ban size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add Member Modal (Mirrors Gym 1) */}
      {showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <div className="panel-title">New Member Registration (Gym 1)</div>
              <button className="btn btn-sm" onClick={() => setShowAdd(false)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="field">
                <label>Member Name *</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. Rohit Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Mobile Number *</label>
                <input
                  className="input"
                  required
                  placeholder="98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="grid-2">
                <div className="field">
                  <label>Plan *</label>
                  <select className="select" value={plan} onChange={(e) => setPlan(e.target.value)}>
                    {plans.map((p) => (
                      <option key={p.plan} value={p.plan}>
                        {p.plan} ({p.days}d · ₹{p.fee})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Fee (blank = plan fee)</label>
                  <input
                    className="input"
                    placeholder="1500"
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label>Start Date (blank = today)</label>
                <input
                  type="date"
                  className="input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, marginBottom: 18, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                Send renewal reminders &amp; gym updates on WhatsApp
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn" onClick={() => setShowAdd(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
