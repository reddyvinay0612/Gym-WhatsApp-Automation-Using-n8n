# 🏋️ Gym WhatsApp Automation System (n8n + Google Sheets + React UI)

Complete automated gym management and WhatsApp renewal/retention system built with **n8n**, **Google Sheets**, and a **React + Vite** command center UI.

## 📦 What's Included

- **`workflows/`** — 7 production-ready n8n workflows:
  - `01_new_member.json` — New member registration form + expiry calculation
  - `02_checkin.json` — Front desk attendance check-in + expiry warning
  - `03_renewal_paid.json` — Payment logging + early/late renewal extension
  - `04_daily_messages.json` — Daily 19:00 IST engine (Renewal, Check-in Day 1/7/21, 7-Day Absent)
  - `05_owner_summary.json` — Daily 21:00 IST owner email report with tap-to-send `wa.me` links
  - `06_error.json` — Global error alert workflow
  - `07_opt_out.json` — Public member WhatsApp opt-out form
- **`sheet/`** — Google Sheet template (`Gym_Manager_Template.xlsx`) and CSV schemas (`Members`, `Attendance`, `Payments`, `Plans`, `Settings`, `SendList`, `Dashboard`)
- **`gym-ui/`** — React JS + Vite Command Center UI (`Dashboard`, `Members`, `Front Desk`, `WhatsApp Queue`, `Owner Report`, `Settings`)

## 🚀 Running the React UI Locally

```bash
cd gym-ui
npm install
npm run dev
```

## 🔧 Setup

1. Upload `sheet/Gym_Manager_Template.xlsx` to Google Drive and save as **Google Sheets**.
2. Run `STEP1_ReplaceSheetURL.ps1` (or replace `PASTE_YOUR_GOOGLE_SHEET_URL` in `workflows/*.json`).
3. Import `06_error.json` first in n8n, followed by the remaining 6 workflows, set timezone to `Asia/Kolkata`, and publish.
4. See `SETUP_CHECKLIST.txt` for the full step-by-step guide.
