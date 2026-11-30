import { useEffect, useState } from 'react';
import {
  Dumbbell,
  LayoutDashboard,
  Users,
  ClipboardCheck,
  MessageSquare,
  Mail,
  Settings as SettingsIcon,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import {
  addDays,
  computeDailyJobs,
  createSeedData,
  DEFAULT_PLANS,
  DEFAULT_SETTINGS,
  makeMemberId,
  normalizePhone,
  timeIST,
  todayIST,
} from './utils/gymLogic';
import DashboardView from './components/DashboardView';
import MembersView from './components/MembersView';
import FrontDeskView from './components/FrontDeskView';
import WhatsAppQueueView from './components/WhatsAppQueueView';
import OwnerReportView from './components/OwnerReportView';
import SettingsView from './components/SettingsView';

const STORAGE_KEY = 'fitness_hub_gym_ui_v1';

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.members)) {
        return {
          ...createSeedData(),
          ...parsed,
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
          plans: parsed.plans?.length ? parsed.plans : DEFAULT_PLANS,
        };
      }
    }
  } catch {
    // fallback to seed
  }
  return {
    ...createSeedData(),
    settings: DEFAULT_SETTINGS,
    plans: DEFAULT_PLANS,
  };
}

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [tab, setTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [renewTarget, setRenewTarget] = useState(null);
  const [renewPlanModal, setRenewPlanModal] = useState('Monthly');
  const [renewAmountModal, setRenewAmountModal] = useState('');

  const todayISO = todayIST();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota
    }
  }, [state]);

  function notify(message, type = 'success') {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3600);
  }

  function handleAddMember({ name, phone: rawPhone, plan: planName, startDate, fee, consent }) {
    const phone = normalizePhone(rawPhone);
    if (!phone) {
      notify('Invalid mobile number! Enter a valid 10-digit Indian mobile number.', 'error');
      return false;
    }
    const planObj = state.plans.find((p) => p.plan.toLowerCase() === String(planName).toLowerCase());
    if (!planObj) {
      notify('Selected plan not found in Plans.', 'error');
      return false;
    }
    const trimmedName = String(name || '').trim();
    if (!trimmedName) {
      notify('Member name is required.', 'error');
      return false;
    }

    const start = startDate || todayISO;
    const expiry = addDays(start, Number(planObj.days));
    const finalFee = String(fee || '').trim() || String(planObj.fee);
    const existingIdx = state.members.findIndex((m) => m.phone === phone);

    if (existingIdx >= 0) {
      const existing = state.members[existingIdx];
      const keepDates = !startDate && existing.start_date && existing.expiry_date;
      const updated = {
        ...existing,
        name: trimmedName,
        plan: keepDates ? existing.plan : planObj.plan,
        fee: keepDates && !String(fee || '').trim() ? existing.fee : finalFee,
        start_date: keepDates ? existing.start_date : start,
        expiry_date: keepDates ? existing.expiry_date : expiry,
        consent_reminders: consent ? 'Yes' : existing.consent_reminders,
        opted_out_date: consent ? '' : existing.opted_out_date,
      };
      const nextMembers = [...state.members];
      nextMembers[existingIdx] = updated;
      setState((s) => ({ ...s, members: nextMembers }));
      notify(`Updated existing member: ${trimmedName}`);
      return true;
    }

    const newRow = {
      member_id: makeMemberId(new Date(), phone),
      name: trimmedName,
      phone,
      plan: planObj.plan,
      fee: finalFee,
      start_date: start,
      expiry_date: expiry,
      joined_date: start,
      consent_reminders: consent ? 'Yes' : 'No',
      opted_out_date: '',
      renewal_sent_for: '',
      last_nudge_date: '',
      checkins_sent: start < todayISO ? '1,7,21' : '',
    };

    setState((s) => ({ ...s, members: [newRow, ...s.members] }));
    notify(`Member saved: ${trimmedName} (expires ${expiry})`);
    return true;
  }

  function handleCheckin(rawPhone) {
    const phone = normalizePhone(rawPhone);
    if (!phone) {
      notify('Invalid mobile number! Enter a valid 10-digit number.', 'error');
      return null;
    }
    const member = state.members.find((m) => m.phone === phone);
    if (!member) {
      notify('Phone number not found in Members. Add member first!', 'error');
      return null;
    }
    const nowTime = timeIST();
    const expired = member.expiry_date < todayISO;
    const row = {
      date: todayISO,
      time: nowTime,
      member_id: member.member_id,
      name: member.name,
      phone,
    };
    setState((s) => ({ ...s, attendance: [...s.attendance, row] }));
    notify(
      expired
        ? `Checked in ${member.name} — ⚠️ Membership expired on ${member.expiry_date}!`
        : `Welcome ${member.name}! Attendance logged at ${nowTime}.`,
      expired ? 'error' : 'success'
    );
    return { name: member.name, time: nowTime, expired, expiry_date: member.expiry_date };
  }

  function handleRenew({ phone: rawPhone, plan: planName, amount }) {
    const phone = normalizePhone(rawPhone);
    if (!phone) {
      notify('Invalid mobile number!', 'error');
      return false;
    }
    const idx = state.members.findIndex((m) => m.phone === phone);
    if (idx < 0) {
      notify('Member not found. Register them first!', 'error');
      return false;
    }
    const existing = state.members[idx];
    const planObj = state.plans.find((p) => p.plan.toLowerCase() === String(planName || existing.plan).toLowerCase());
    if (!planObj) {
      notify('Plan not found.', 'error');
      return false;
    }
    const oldExpiry = existing.expiry_date;
    const from = oldExpiry && oldExpiry > todayISO ? oldExpiry : todayISO;
    const newExpiry = addDays(from, Number(planObj.days));
    const paidAmount = String(amount || '').trim() || String(planObj.fee);

    const updatedMember = {
      ...existing,
      plan: planObj.plan,
      fee: paidAmount,
      start_date: from,
      expiry_date: newExpiry,
    };
    const nextMembers = [...state.members];
    nextMembers[idx] = updatedMember;

    const paymentRow = {
      date: todayISO,
      member_id: existing.member_id,
      name: existing.name,
      phone,
      plan: planObj.plan,
      amount: paidAmount,
      old_expiry: oldExpiry,
      new_expiry: newExpiry,
    };

    setState((s) => ({
      ...s,
      members: nextMembers,
      payments: [...s.payments, paymentRow],
    }));
    notify(`Renewed ${existing.name}! New expiry: ${newExpiry}`);
    return true;
  }

  function handleOptOut(rawPhone) {
    const phone = normalizePhone(rawPhone);
    if (!phone) {
      notify('Invalid mobile number!', 'error');
      return false;
    }
    const idx = state.members.findIndex((m) => m.phone === phone);
    if (idx < 0) {
      notify('No member found with that phone number.', 'error');
      return false;
    }
    const nextMembers = [...state.members];
    nextMembers[idx] = {
      ...nextMembers[idx],
      consent_reminders: 'No',
      opted_out_date: todayISO,
    };
    setState((s) => ({ ...s, members: nextMembers }));
    notify(`${nextMembers[idx].name} unsubscribed from WhatsApp reminders.`);
    return true;
  }

  function handleRunDailyEngine() {
    const jobs = computeDailyJobs(state.members, state.attendance, state.settings, todayISO);
    if (jobs.length === 0) {
      notify('No new messages due right now — everyone eligible is already queued.');
      return;
    }
    const nextMembers = state.members.map((m) => {
      const job = jobs.find((j) => j.member_id === m.member_id);
      return job ? { ...m, ...job.mark } : m;
    });
    const newSendRows = jobs.map((j) => j.sendlist_row);
    setState((s) => ({
      ...s,
      members: nextMembers,
      sendList: [...s.sendList, ...newSendRows],
    }));
    notify(`Queued ${jobs.length} WhatsApp message(s) into SendList!`);
  }

  const pendingJobsCount = computeDailyJobs(state.members, state.attendance, state.settings, todayISO).length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'members', label: 'Members', icon: Users, badge: state.members.length },
    { id: 'frontdesk', label: 'Front Desk Forms', icon: ClipboardCheck },
    {
      id: 'whatsapp',
      label: 'WhatsApp Queue',
      icon: MessageSquare,
      badge: pendingJobsCount || state.sendList.length,
      badgeColor: pendingJobsCount ? 'amber' : 'green',
    },
    { id: 'report', label: 'Owner Report', icon: Mail },
    { id: 'settings', label: 'Settings & Plans', icon: SettingsIcon },
  ];

  const titles = {
    dashboard: ['Command Center', `Live overview for ${state.settings.gym_name} · ${todayISO}`],
    members: ['Members Directory', 'Manage memberships, WhatsApp consent & quick renewals'],
    frontdesk: ['Front Desk Reception', 'Instant check-ins, new members, renewals & opt-outs'],
    whatsapp: ['WhatsApp Send Queue (Gym 4)', '19:00 daily message engine & one-tap wa.me links'],
    report: ['Owner Nightly Summary (Gym 5)', '21:00 daily email preview, payments & attendance logs'],
    settings: ['Settings & Plans', 'Configure Fitness Hub, n8n endpoints & Google Sheet'],
  };

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Dumbbell size={21} />
          </div>
          <div>
            <div className="brand-title">{state.settings.gym_name || 'Fitness Hub'}</div>
            <div className="brand-sub">WhatsApp Automation UI</div>
          </div>
        </div>

        <div className="nav-section-label">Workspace</div>
        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <span className="nav-btn-left">
                  <Icon size={17} />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className={`nav-badge ${item.badgeColor || ''}`}>{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="mode-pill">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="pulse-dot" />
              <strong>{state.settings.send_mode === 'api' ? 'API Mode' : 'Lite Mode'}</strong>
            </span>
            <span style={{ color: 'var(--text-muted)' }}>IST 19:00</span>
          </div>
          <a href={state.settings.sheet_url} target="_blank" rel="noreferrer" className="btn btn-sm">
            Google Sheet <ExternalLink size={12} />
          </a>
          <a href={state.settings.n8n_url} target="_blank" rel="noreferrer" className="btn btn-sm">
            n8n Workflows <ExternalLink size={12} />
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-area">
        <header className="topbar">
          <div>
            <div className="topbar-title">{titles[tab][0]}</div>
            <div className="topbar-sub">{titles[tab][1]}</div>
          </div>
          <div className="topbar-actions">
            <button className="btn btn-sm" onClick={() => setTab('frontdesk')}>
              Quick Check-in
            </button>
            <button className="btn btn-primary btn-sm" onClick={handleRunDailyEngine}>
              Run Daily WA Check
            </button>
          </div>
        </header>

        <div className="content">
          {tab === 'dashboard' && (
            <DashboardView
              members={state.members}
              attendance={state.attendance}
              payments={state.payments}
              sendList={state.sendList}
              settings={state.settings}
              todayISO={todayISO}
              onNavigate={setTab}
              onRunDailyEngine={handleRunDailyEngine}
              onQuickCheckin={handleCheckin}
            />
          )}

          {tab === 'members' && (
            <MembersView
              members={state.members}
              plans={state.plans}
              todayISO={todayISO}
              onAddMember={handleAddMember}
              onCheckin={handleCheckin}
              onOpenRenew={(m) => {
                setRenewTarget(m);
                setRenewPlanModal(m.plan || 'Monthly');
                setRenewAmountModal('');
              }}
              onOptOut={handleOptOut}
            />
          )}

          {tab === 'frontdesk' && (
            <FrontDeskView
              members={state.members}
              plans={state.plans}
              settings={state.settings}
              todayISO={todayISO}
              onAddMember={handleAddMember}
              onCheckin={handleCheckin}
              onRenew={handleRenew}
              onOptOut={handleOptOut}
            />
          )}

          {tab === 'whatsapp' && (
            <WhatsAppQueueView
              members={state.members}
              attendance={state.attendance}
              sendList={state.sendList}
              settings={state.settings}
              todayISO={todayISO}
              onRunDailyEngine={handleRunDailyEngine}
            />
          )}

          {tab === 'report' && (
            <OwnerReportView
              members={state.members}
              attendance={state.attendance}
              payments={state.payments}
              sendList={state.sendList}
              settings={state.settings}
              todayISO={todayISO}
            />
          )}

          {tab === 'settings' && (
            <SettingsView
              settings={state.settings}
              plans={state.plans}
              onSaveSettings={(nextSettings) => {
                setState((s) => ({ ...s, settings: nextSettings }));
                notify('Settings saved!');
              }}
              onResetDemo={() => {
                setState((s) => ({ ...s, ...createSeedData() }));
                notify('Sample demo data restored!');
              }}
              onClearData={() => {
                setState((s) => ({ ...s, members: [], attendance: [], payments: [], sendList: [] }));
                notify('All member & log data cleared.');
              }}
            />
          )}
        </div>
      </main>

      {/* Quick Renew Modal from Members Table */}
      {renewTarget && (
        <div className="modal-backdrop" onClick={() => setRenewTarget(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <div className="panel-title">Renew {renewTarget.name}</div>
              <button className="btn btn-sm" onClick={() => setRenewTarget(null)}>
                <X size={15} />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const ok = handleRenew({
                  phone: renewTarget.phone,
                  plan: renewPlanModal,
                  amount: renewAmountModal,
                });
                if (ok) setRenewTarget(null);
              }}
            >
              <div className="field">
                <label>Plan</label>
                <select
                  className="select"
                  value={renewPlanModal}
                  onChange={(e) => setRenewPlanModal(e.target.value)}
                >
                  {state.plans.map((p) => (
                    <option key={p.plan} value={p.plan}>
                      {p.plan} ({p.days} days · ₹{p.fee})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Amount Paid (blank = plan fee)</label>
                <input
                  className="input"
                  placeholder="1500"
                  value={renewAmountModal}
                  onChange={(e) => setRenewAmountModal(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn" onClick={() => setRenewTarget(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm Renewal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`toast ${toast.type === 'error' ? 'error' : ''}`}>
          {toast.type === 'error' ? <AlertCircle size={18} color="#fb7185" /> : <CheckCircle2 size={18} color="#34d399" />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
