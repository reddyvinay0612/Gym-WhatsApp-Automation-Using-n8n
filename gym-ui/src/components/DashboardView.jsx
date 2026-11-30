import {
  Users,
  Clock,
  AlertTriangle,
  Activity,
  MessageSquare,
  IndianRupee,
  ExternalLink,
  Play,
  ArrowUpRight,
  CheckCircle2,
  Workflow,
} from 'lucide-react';
import {
  dateLabel,
  daysBetween,
  getMemberStatus,
  N8N_WORKFLOWS,
  computeDailyJobs,
} from '../utils/gymLogic';

export default function DashboardView({
  members,
  attendance,
  payments,
  sendList,
  settings,
  todayISO,
  onNavigate,
  onRunDailyEngine,
  onQuickCheckin,
}) {
  const activeCount = members.filter((m) => m.expiry_date >= todayISO).length;
  const expiringWeek = members.filter(
    (m) => m.expiry_date >= todayISO && daysBetween(todayISO, m.expiry_date) <= 7
  );
  const expiredMembers = members.filter((m) => m.expiry_date && m.expiry_date < todayISO);
  const todayVisits = attendance.filter((a) => a.date === todayISO);
  const pendingJobs = computeDailyJobs(members, attendance, settings, todayISO);
  const revenueMonth = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const atRiskRevenue = expiredMembers.reduce((sum, m) => sum + (Number(m.fee) || 0), 0);

  return (
    <div>
      {/* KPI Grid */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-header">
            <span>Active Members</span>
            <div className="kpi-icon" style={{ background: 'var(--accent-green-soft)', color: '#34d399' }}>
              <Users size={18} />
            </div>
          </div>
          <div className="kpi-value">{activeCount}</div>
          <div className="kpi-foot">Out of {members.length} total registered</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span>Renewing This Week</span>
            <div className="kpi-icon" style={{ background: 'var(--accent-amber-soft)', color: '#fbbf24' }}>
              <Clock size={18} />
            </div>
          </div>
          <div className="kpi-value">{expiringWeek.length}</div>
          <div className="kpi-foot">Next 7 days expiry window</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span>Expired / Pending</span>
            <div className="kpi-icon" style={{ background: 'var(--accent-rose-soft)', color: '#fb7185' }}>
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="kpi-value">{expiredMembers.length}</div>
          <div className="kpi-foot">₹{atRiskRevenue.toLocaleString('en-IN')} renewal at risk</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span>Today&apos;s Attendance</span>
            <div className="kpi-icon" style={{ background: 'var(--accent-cyan-soft)', color: '#22d3ee' }}>
              <Activity size={18} />
            </div>
          </div>
          <div className="kpi-value">{todayVisits.length}</div>
          <div className="kpi-foot">Check-ins logged today ({dateLabel(todayISO)})</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span>Revenue Logged</span>
            <div className="kpi-icon" style={{ background: 'var(--accent-indigo-soft)', color: '#818cf8' }}>
              <IndianRupee size={18} />
            </div>
          </div>
          <div className="kpi-value">₹{revenueMonth.toLocaleString('en-IN')}</div>
          <div className="kpi-foot">{payments.length} renewal / join payments</div>
        </div>
      </div>

      {/* Main 2-Column Overview */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Pending WhatsApp Queue Card */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <MessageSquare size={18} color="#34d399" />
              Daily WhatsApp Engine (Gym 4)
            </div>
            <span className={`badge ${pendingJobs.length ? 'amber' : 'green'}`}>
              {pendingJobs.length ? `${pendingJobs.length} due now` : 'All caught up'}
            </span>
          </div>

          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 14 }}>
            Automatically selects 1 message per member per day in priority order:
            <strong> Renewal (0–3d) → Check-in (Day 1/7/21) → Absent (7+ days)</strong>.
          </p>

          {pendingJobs.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
              {pendingJobs.slice(0, 3).map((job) => (
                <div
                  key={job.member_id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{job.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      <span className="mono">{job.phone}</span> ·{' '}
                      <span className="badge cyan" style={{ padding: '1px 7px', fontSize: 10.5 }}>
                        {job.kind}
                      </span>
                    </div>
                  </div>
                  <a
                    href={job.wa_link}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    Send WA <ArrowUpRight size={14} />
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                padding: 14,
                borderRadius: 10,
                background: 'var(--accent-green-soft)',
                color: '#34d399',
                fontSize: 13,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 16,
              }}
            >
              <CheckCircle2 size={16} /> All eligible reminders for today have already been queued in SendList.
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-sm" onClick={onRunDailyEngine}>
              <Play size={14} /> Run 19:00 Engine Now
            </button>
            <button className="btn btn-sm" onClick={() => onNavigate('whatsapp')}>
              Open Send Queue ({sendList.length})
            </button>
          </div>
        </div>

        {/* Expiring Soon & Quick Actions */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <Clock size={18} color="#fbbf24" />
              Expiring Within 7 Days
            </div>
            <button className="btn btn-sm" onClick={() => onNavigate('members')}>
              View All
            </button>
          </div>

          {expiringWeek.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>No memberships expiring in the next 7 days.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Plan</th>
                    <th>Expiry</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {expiringWeek.map((m) => {
                    const left = daysBetween(todayISO, m.expiry_date);
                    return (
                      <tr key={m.member_id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{m.name}</div>
                          <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                            {m.phone}
                          </div>
                        </td>
                        <td>{m.plan} (₹{m.fee})</td>
                        <td>
                          <span className={`badge ${left <= 2 ? 'rose' : 'amber'}`}>
                            {dateLabel(m.expiry_date)} ({left === 0 ? 'Today' : `${left}d`})
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm"
                            onClick={() => onQuickCheckin(m.phone)}
                          >
                            Check-in
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* 7 n8n Workflows Live Map */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <Workflow size={18} color="#818cf8" />
            Connected n8n Automation Pipeline (7 Workflows)
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <a href={settings.n8n_url} target="_blank" rel="noreferrer" className="btn btn-sm">
              Open n8n <ExternalLink size={13} />
            </a>
            <a href={settings.sheet_url} target="_blank" rel="noreferrer" className="btn btn-sm">
              Open Google Sheet <ExternalLink size={13} />
            </a>
          </div>
        </div>

        <div className="grid-3">
          {N8N_WORKFLOWS.map((wf) => (
            <div
              key={wf.id}
              style={{
                padding: 14,
                borderRadius: 12,
                background: 'var(--bg-input)',
                border: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span className="badge green">{wf.code}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{wf.type}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{wf.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{wf.desc}</div>
              </div>
              {wf.path && (
                <a
                  href={`${settings.n8n_url}${wf.path}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm"
                  style={{ width: '100%' }}
                >
                  Open n8n Form <ExternalLink size={12} />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
