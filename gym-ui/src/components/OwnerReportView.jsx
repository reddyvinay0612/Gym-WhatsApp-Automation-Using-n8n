import { Mail, ArrowUpRight, IndianRupee, Activity } from 'lucide-react';
import { buildOwnerSummary, dateLabel, lastSeen } from '../utils/gymLogic';

export default function OwnerReportView({ members, attendance, payments, sendList, settings, todayISO }) {
  const summary = buildOwnerSummary(members, attendance, sendList, todayISO);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Gym 5 Nightly Email Preview */}
      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-title">
              <Mail size={18} color="#34d399" />
              Gym 5: Owner Nightly Report (21:00 IST Preview)
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
              Subject: <strong>{settings.gym_name || 'Gym'} report {dateLabel(todayISO)}</strong> · To:{' '}
              <span className="mono">{settings.owner_email}</span>
            </div>
          </div>
          <span className="badge green">Aaj ki attendance: {summary.todayVisits.length}</span>
        </div>

        <div className="grid-3" style={{ marginBottom: 18 }}>
          <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-input)', border: '1px solid var(--border)' }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: '#fbbf24', marginBottom: 10 }}>
              Is hafte renewal ({summary.renewingThisWeek.length})
            </div>
            {summary.renewingThisWeek.length === 0 ? (
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Koi nahi</div>
            ) : (
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
                {summary.renewingThisWeek.map((m) => (
                  <li key={m.member_id}>
                    <strong>{m.name}</strong> <span className="mono">({m.phone})</span>
                    <div style={{ color: 'var(--text-secondary)', fontSize: 11.5 }}>
                      {dateLabel(m.expiry_date)} · {m.plan} ₹{m.fee}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-input)', border: '1px solid var(--border)' }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: '#fb7185', marginBottom: 10 }}>
              Expired, renewal baaki ({summary.expiredUnrenewed.length})
            </div>
            {summary.expiredUnrenewed.length === 0 ? (
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Koi nahi</div>
            ) : (
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
                {summary.expiredUnrenewed.map((m) => (
                  <li key={m.member_id}>
                    <strong>{m.name}</strong> <span className="mono">({m.phone})</span>
                    <div style={{ color: 'var(--text-secondary)', fontSize: 11.5 }}>
                      {dateLabel(m.expiry_date)} ko khatam
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-input)', border: '1px solid var(--border)' }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: '#22d3ee', marginBottom: 10 }}>
              7+ din se nahi aaye ({summary.absent7Plus.length})
            </div>
            {summary.absent7Plus.length === 0 ? (
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Koi nahi</div>
            ) : (
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
                {summary.absent7Plus.map((m) => {
                  const seen = lastSeen(m, attendance);
                  return (
                    <li key={m.member_id}>
                      <strong>{m.name}</strong> <span className="mono">({m.phone})</span>
                      <div style={{ color: 'var(--text-secondary)', fontSize: 11.5 }}>
                        {seen ? `Last visit: ${dateLabel(seen)}` : 'Abhi tak nahi aaye'}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-input)', border: '1px solid var(--border)' }}>
          <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 10 }}>
            Aaj bhejne wale WhatsApp ({summary.recentSends.length})
          </div>
          {summary.recentSends.length === 0 ? (
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Koi link queue mein nahi hai.</div>
          ) : (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {summary.recentSends.map((s, i) => (
                <a
                  key={`${s.member_id}-${i}`}
                  href={s.wa_link}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary btn-sm"
                >
                  {s.name}: {s.type} {s.date !== todayISO ? `(${dateLabel(s.date)})` : ''} <ArrowUpRight size={13} />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Payments & Attendance Ledgers */}
      <div className="grid-2">
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <IndianRupee size={18} color="#818cf8" />
              Payments Ledger ({payments.length})
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Member</th>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>New Expiry</th>
                </tr>
              </thead>
              <tbody>
                {[...payments].reverse().map((p, idx) => (
                  <tr key={`${p.member_id}-${idx}`}>
                    <td className="mono" style={{ fontSize: 12 }}>{p.date}</td>
                    <td>{p.name}</td>
                    <td>{p.plan}</td>
                    <td style={{ fontWeight: 700, color: '#34d399' }}>₹{p.amount}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{p.new_expiry}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <Activity size={18} color="#22d3ee" />
              Attendance Log ({attendance.length})
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Member</th>
                  <th>Phone</th>
                </tr>
              </thead>
              <tbody>
                {[...attendance].reverse().map((a, idx) => (
                  <tr key={`${a.member_id}-${idx}`}>
                    <td className="mono" style={{ fontSize: 12 }}>{a.date}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{a.time}</td>
                    <td style={{ fontWeight: 600 }}>{a.name}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{a.phone}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
