import { MessageSquare, Play, ArrowUpRight, Sparkles, Clock } from 'lucide-react';
import { computeDailyJobs, dateLabel } from '../utils/gymLogic';

export default function WhatsAppQueueView({
  members,
  attendance,
  sendList,
  settings,
  todayISO,
  onRunDailyEngine,
}) {
  const pendingJobs = computeDailyJobs(members, attendance, settings, todayISO);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Eligible Now (Preview of Gym 4 19:00 Run) */}
      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-title">
              <Sparkles size={18} color="#34d399" />
              Ready to Queue Today ({pendingJobs.length})
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
              Live calculation using Gym 4&apos;s exact rules (1 message/member/day · Renewal &gt; Check-in &gt; Absent)
            </div>
          </div>
          <button className="btn btn-primary" onClick={onRunDailyEngine}>
            <Play size={15} /> Run 19:00 Engine &amp; Add to SendList
          </button>
        </div>

        {pendingJobs.length === 0 ? (
          <div
            style={{
              padding: 20,
              borderRadius: 12,
              background: 'var(--bg-input)',
              border: '1px solid var(--border)',
              textAlign: 'center',
              color: 'var(--text-secondary)',
              fontSize: 13.5,
            }}
          >
            No new messages due right now. All eligible members for {dateLabel(todayISO)} are already in SendList below!
          </div>
        ) : (
          <div className="grid-2">
            {pendingJobs.map((job) => (
              <div
                key={job.member_id}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontWeight: 700, fontSize: 14.5 }}>{job.name}</span>{' '}
                    <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      ({job.phone})
                    </span>
                  </div>
                  <span className="badge amber">{job.kind}</span>
                </div>
                <div className="wa-preview">{job.message}</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <a href={job.wa_link} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                    Open in WhatsApp <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SendList History */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <MessageSquare size={18} color="#22d3ee" />
            SendList Log ({sendList.length})
          </div>
          <span className="badge muted">
            <Clock size={12} /> Mode: {settings.send_mode.toUpperCase()}
          </span>
        </div>

        {sendList.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No messages logged yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Member</th>
                  <th>Type</th>
                  <th>WhatsApp Message</th>
                  <th>Tap to Send</th>
                </tr>
              </thead>
              <tbody>
                {[...sendList].reverse().map((s, idx) => (
                  <tr key={`${s.member_id}-${s.date}-${idx}`}>
                    <td className="mono" style={{ fontSize: 12 }}>{s.date}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{s.name}</div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{s.phone}</div>
                    </td>
                    <td>
                      <span className={`badge ${s.type === 'renewal' ? 'amber' : s.type === 'absent' ? 'rose' : 'cyan'}`}>
                        {s.type}
                      </span>
                    </td>
                    <td style={{ maxWidth: 440 }}>
                      <div className="wa-preview" style={{ padding: '8px 10px', fontSize: 11.5 }}>
                        {s.message}
                      </div>
                    </td>
                    <td>
                      <a href={s.wa_link} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                        Send WA <ArrowUpRight size={14} />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
