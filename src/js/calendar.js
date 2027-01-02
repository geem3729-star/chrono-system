import { auth, db, ref, set, onValue, onAuthStateChanged } from './firebase.js';

/* ============================================================
   CHRONO SYSTEM â€” FULL SCHOOL CALENDAR / EVENTS / TIMETABLE
   ============================================================ */

const weekCSS = `
<style id="chrono-calendar-css">
/* ---------- GLOBAL THEME VARIABLES (DARK DEFAULT) ---------- */
:root {
  --cal-bg: #0a0a0a;
  --cal-panel: #0f0f0f;
  --cal-panel-alt: #111111;
  --cal-border: #1f1f1f;
  --cal-text: #f5f5f5;
  --cal-muted: #888888;
  --cal-time: #666666;
  --cal-header-bg: #0a0a0a;
  --cal-today-col: rgba(59, 130, 246, 0.08);
  --cal-today-text: #ef4444;
  --cal-blue: #141414;
  --cal-blue-text: #ffffff;
  --cal-input-bg: #0a0a0a;
  --cal-modal-bg: #141414;
  --cal-empty-box: #e5e7eb;
  --cal-empty-text: #888888;
}

/* ---------- LIGHT MODE FOR WHOLE APP + MODALS ---------- */
html[data-theme="light"],
body[data-theme="light"],
body.light-mode {
  --cal-bg: #f8fafc;
  --cal-panel: #ffffff;
  --cal-panel-alt: #fafafa;
  --cal-border: #e5e7eb;
  --cal-text: #111827;
  --cal-muted: #6b7280;
  --cal-time: #6b7280;
  --cal-header-bg: #ffffff;
  --cal-today-col: #e8f3ff;
  --cal-today-text: #1d4ed8;
  --cal-blue: #141414;
  --cal-blue-text: #ffffff;
  --cal-input-bg: #ffffff;
  --cal-modal-bg: #ffffff;
  --cal-empty-box: #f3f4f6;
  --cal-empty-text: #6b7280;
}

/* ---------- SHELL / TOPBAR ---------- */
.cal-shell {
  color: var(--cal-text);
  background: var(--cal-bg);
  border-radius: 16px;
  position: relative;
  min-height: 70vh;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
}

.cal-main-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 4px 6px 10px 2px;
}

.cal-drawer-btn {
  background: var(--cal-panel-alt);
  border: 1px solid var(--cal-border);
  color: var(--cal-text);
  width: 34px;
  height: 34px;
  border-radius: 9px;
  font-size: 1.05rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.view-toggle {
  display: flex;
  background: #141414;
  border: 1px solid #1f1f1f;
  border-radius: 8px;
  padding: 3px;
  gap: 3px;
}
.toggle-btn {
  background: transparent;
  border: none;
  color: #888;
  font-weight: 600;
  font-size: 0.82rem;
  cursor: pointer;
  padding: 5px 14px;
  border-radius: 6px;
  transition: 0.2s;
}
.toggle-btn.active { background: #ff8c00; color: #fff; }

html[data-theme="light"] .view-toggle,
body.light-mode .view-toggle { background: #f3f4f6; border-color: #d1d5db; }
html[data-theme="light"] .toggle-btn,
body.light-mode .toggle-btn { color: #4b5563; }

/* ---------- BLUE SUBHEADER ---------- */
.cal-subheader {
  background: var(--cal-blue);
  color: var(--cal-blue-text);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 14px 14px 0 0;
  width: 100%;
  box-sizing: border-box;
}
.cal-subheader h2 { margin: 0; font-size: 1.05rem; font-weight: 700; line-height: 1.2; }
.cal-subheader p { margin: 2px 0 0; font-size: 0.75rem; opacity: 0.9; }
.cal-subheader-left { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
.cal-subheader-btn {
  background: transparent;
  border: none;
  color: #fff;
  font-size: 1.15rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  flex-shrink: 0;
}

/* ---------- DRAWER ---------- */
.cal-drawer-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  z-index: 9990;
  display: flex;
}
.cal-drawer-panel {
  width: 280px;
  max-width: 82vw;
  height: 100%;
  background: var(--cal-panel);
  border-right: 1px solid var(--cal-border);
  padding: 20px 16px;
  overflow-y: auto;
  color: var(--cal-text);
}
.cal-drawer-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 10px;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.92rem;
  color: var(--cal-text);
  border-bottom: 1px solid var(--cal-border);
}
.cal-drawer-item:hover { background: var(--cal-panel-alt); }
.cal-drawer-item .dot { width: 10px; height: 10px; border-radius: 50%; background: #ef4444; }

/* ---------- MONTH VIEW ---------- */
.calendar-layout { display: flex; gap: 16px; width: 100%; max-width: 100%; box-sizing: border-box; }
.calendar-left, .calendar-right {
  background: var(--cal-panel);
  border: 1px solid var(--cal-border);
  border-radius: 16px;
  padding: 14px;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  min-width: 0;
}
.calendar-left { flex: 2; min-width: 0; }
.calendar-right { flex: 1; min-width: 260px; }

.cal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.cal-header h2 { margin: 0; color: var(--cal-text); font-size: 1.05rem; }
.cal-nav-btn {
  background: var(--cal-panel-alt);
  border: 1px solid var(--cal-border);
  color: var(--cal-text);
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1.05rem;
}

.cal-grid {
  display: grid !important;
  grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
  gap: 5px !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
.cal-day-name {
  text-align: center;
  color: var(--cal-muted);
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  padding: 2px 0;
  min-width: 0;
}
.cal-cell {
  min-height: 60px;
  min-width: 0 !important;
  width: 100% !important;
  border: 1px solid var(--cal-border);
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background: var(--cal-panel);
  cursor: pointer;
  aspect-ratio: auto !important;
  box-sizing: border-box !important;
  padding: 2px !important;
}
.cal-cell.cal-empty { border: none; background: transparent; cursor: default; }
.cal-date-num {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-weight: 700;
  font-size: 0.82rem;
}
.cal-today .cal-date-num { background: var(--cal-blue); color: #fff; }

.cal-list-header h3 { margin: 0; color: var(--cal-text); font-size: 0.98rem; }
.cal-list-header p { margin: 2px 0 0; color: var(--cal-muted); font-size: 0.74rem; }
.cal-empty-msg { color: var(--cal-muted); font-size: 0.85rem; text-align: center; padding: 24px 8px; }
.cal-event-row {
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  text-align: left !important;
  gap: 2px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--cal-panel-alt);
  cursor: pointer;
  margin-bottom: 8px;
  border: 1px solid var(--cal-border);
}
.cal-event-title { font-size: 0.84rem; font-weight: 600; color: var(--cal-text); text-align: left; }
.cal-event-module { font-size: 0.72rem; text-align: left; }

/* ---------- WEEK VIEW ---------- */
.week-split-layout {
  display: flex !important;
  gap: 16px;
  height: calc(100vh - 170px) !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
.week-left-panel {
  flex: 2;
  min-width: 0 !important;
  display: flex;
  flex-direction: column;
  background: var(--cal-panel) !important;
  border: 1px solid var(--cal-border) !important;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
  box-sizing: border-box !important;
}
.week-right-panel {
  flex: 1;
  min-width: 280px;
  display: flex;
  flex-direction: column;
  background: var(--cal-panel) !important;
  border: 1px solid var(--cal-border) !important;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
  box-sizing: border-box !important;
}

.week-header {
  display: flex !important;
  justify-content: center;
  align-items: center;
  padding: 10px 14px;
  border-bottom: 1px solid var(--cal-border) !important;
  background: var(--cal-header-bg) !important;
}
.week-header-left { display: flex; align-items: center; gap: 16px; }
.week-date-range { color: var(--cal-text) !important; font-size: 0.98rem; font-weight: 700; min-width: 115px; text-align: center; }
.nav-arrow {
  background: var(--cal-panel-alt) !important;
  border: 1px solid var(--cal-border) !important;
  color: var(--cal-text) !important;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.05rem;
  flex-shrink: 0;
}

.week-grid-scroll-area {
  flex: 1 !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  display: flex !important;
  flex-direction: column !important;
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
}
.week-day-headers {
  display: flex !important;
  flex-direction: row !important;
  background: var(--cal-header-bg) !important;
  border-bottom: 1px solid var(--cal-border) !important;
  position: sticky;
  top: 0;
  z-index: 10;
  flex-shrink: 0;
  width: 100% !important;
  min-width: 0 !important;
}
.corner-spacer {
  width: 50px !important;
  min-width: 50px !important;
  flex-shrink: 0;
  border-right: 1px solid var(--cal-border) !important;
  background: var(--cal-header-bg) !important;
}
.header-col {
  flex: 1 !important;
  min-width: 0 !important;
  text-align: center;
  padding: 7px 0;
  font-size: 0.65rem;
  font-weight: 700;
  color: var(--cal-muted) !important;
  text-transform: uppercase;
  border-right: 1px solid var(--cal-border) !important;
}
.header-col .date-num { font-size: 0.95rem; font-weight: 800; display: block; color: var(--cal-text) !important; margin-top: 2px; }
.header-col.today, .header-col.today .date-num { color: var(--cal-today-text) !important; }

.week-grid-body { display: flex !important; flex-direction: row !important; flex: 1; position: relative; width: 100% !important; min-width: 0 !important; }
.week-time-axis {
  width: 50px !important;
  min-width: 50px !important;
  flex-shrink: 0;
  border-right: 1px solid var(--cal-border) !important;
  background: var(--cal-header-bg) !important;
}
.time-label {
  height: 60px;
  position: relative;
  color: var(--cal-time) !important;
  font-size: 0.62rem;
  text-align: right;
  padding-right: 6px;
  transform: translateY(-8px);
}
.week-columns { flex: 1 !important; display: flex !important; flex-direction: row !important; position: relative; min-width: 0 !important; width: 100% !important; }
.week-day-col {
  flex: 1 !important;
  min-width: 0 !important;
  border-right: 1px solid var(--cal-border) !important;
  position: relative;
  height: calc(24 * 60px) !important;
  background: var(--cal-panel) !important;
}
.week-day-col:nth-child(even) { background: var(--cal-panel-alt) !important; }
.week-day-col.today-col { background: var(--cal-today-col) !important; }

.hour-line { position: absolute; width: 100%; height: 1px; background: var(--cal-border) !important; z-index: 0; }
.week-event-block {
  position: absolute;
  width: 96%;
  left: 2%;
  border-radius: 6px;
  padding: 4px 5px;
  font-size: 0.66rem;
  font-weight: 600;
  color: #fff;
  z-index: 2;
  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
  background: linear-gradient(135deg,
    color-mix(in srgb, var(--event-color, #3b82f6) 88%, #0a0a0a) 0%,
    color-mix(in srgb, var(--event-color, #3b82f6) 55%, #0a0a0a) 100%);
  border-left: 3px solid var(--event-color, #3b82f6);
  cursor: pointer;
  transition: 0.1s;
  overflow: hidden;
  box-sizing: border-box;
}
.week-event-block:hover { transform: scale(1.02); z-index: 6; }
.week-event-block .event-time { font-size: 0.56rem; opacity: 0.88; margin-bottom: 1px; font-weight: 700; }
.current-time-line { position: absolute; width: 100%; height: 2px; background: #ef4444; z-index: 5; left: 0; pointer-events: none; }
.current-time-dot { width: 8px; height: 8px; background: #ef4444; border-radius: 50%; position: absolute; left: -4px; top: -3px; }

/* RIGHT EVENTS PANEL */
.right-panel-header {
  background: var(--cal-blue) !important;
  padding: 14px 16px;
  color: #fff !important;
  border-bottom: 1px solid var(--cal-border) !important;
}
.right-panel-header h3 { margin: 0; font-size: 0.96rem; font-weight: 700; }
.right-panel-header p { margin: 2px 0 0; font-size: 0.73rem; opacity: 0.9; }
.right-panel-body { flex: 1; overflow-y: auto; padding: 12px; }
.right-event-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 8px;
  border-radius: 8px;
  border-left: 3px solid var(--event-color, #3b82f6);
  background: var(--cal-panel-alt);
  margin-bottom: 8px;
  cursor: pointer;
}
.right-event-row .ret-time { font-size: 0.66rem; color: var(--cal-muted); }
.right-event-row .ret-title { font-size: 0.8rem; font-weight: 600; color: var(--cal-text); }
.right-event-row .ret-sub { font-size: 0.66rem; color: var(--event-color, #3b82f6); }

.empty-state-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 26px 12px;
  text-align: center;
}
.empty-state-icon {
  width: 82px;
  height: 82px;
  background: var(--cal-empty-box) !important;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  position: relative;
}
.empty-state-icon::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 15px;
  background: #a8876a;
  border-radius: 12px 12px 0 0;
}
.checkmark-svg { width: 40px; height: 40px; color: #ef4444; position: relative; z-index: 2; margin-top: 8px; }
.empty-state-text { color: var(--cal-empty-text) !important; font-size: 0.86rem; font-weight: 600; }

/* PENDING PILL */
.pending-pill-btn {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--cal-blue);
  color: #fff;
  border: none;
  border-radius: 10px;
  padding: 9px 20px;
  font-weight: 800;
  font-size: 0.68rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: pointer;
  z-index: 15;
  box-shadow: 0 4px 14px rgba(0,0,0,0.35);
  white-space: nowrap;
}
.pending-pill-btn:hover { filter: brightness(1.08); }

/* FAB */
.fab-btn {
  position: fixed;
  bottom: 18px;
  right: 16px;
  width: 50px;
  height: 50px;
  background: #141414;
  color: #fff;
  border: none;
  border-radius: 16px;
  font-size: 1.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(43, 143, 217, 0.45);
  transition: 0.2s;
  z-index: 999;
  line-height: 1;
}
.fab-btn:hover { background: #1f7ab8; transform: translateY(-2px); }

/* ---------- ALL EVENTS / SUBJECTS / TIMETABLE ---------- */
.cal-list-page {
  background: var(--cal-panel);
  border: 1px solid var(--cal-border);
  border-radius: 14px;
  overflow: hidden;
  width: 100%;
  box-sizing: border-box;
}
.cal-list-body { padding: 12px 14px 80px; }
.cal-section-label {
  font-size: 0.76rem;
  font-weight: 800;
  color: var(--cal-text);
  margin: 14px 0 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.cal-section-dot { width: 8px; height: 8px; border-radius: 50%; background: #ef4444; display: inline-block; }

.event-list-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 6px;
  border-bottom: 1px solid var(--cal-border);
  cursor: pointer;
}
.event-row-circle {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 800;
  font-size: 0.9rem;
  flex-shrink: 0;
}
.event-row-date {
  width: 60px;
  flex-shrink: 0;
  font-size: 0.64rem;
  color: var(--cal-muted);
  line-height: 1.25;
}
.event-row-date strong { display: block; color: var(--cal-text); font-size: 0.7rem; }
.event-row-title {
  flex: 1;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--cal-text);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.event-row-title.completed-text { text-decoration: line-through; opacity: 0.55; }
.event-row-check {
  width: 20px;
  height: 20px;
  accent-color: var(--cal-blue);
  cursor: pointer;
  flex-shrink: 0;
}

.subject-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 14px;
  border-bottom: 1px solid var(--cal-border);
  cursor: pointer;
  color: var(--cal-text);
  font-weight: 600;
  font-size: 0.88rem;
}
.subject-color-bar {
  width: 9px;
  align-self: stretch;
  border-radius: 2px;
  margin: -15px -14px -15px 0;
}

/* TIMETABLE PAGE */
.tt-page-grid-wrap {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--cal-panel);
  border-radius: 0 0 14px 14px;
  width: 100%;
  box-sizing: border-box;
}
.tt-page-grid {
  display: flex;
  min-height: 900px;
  position: relative;
  width: 100%;
  box-sizing: border-box;
}
.tt-time-axis {
  width: 44px;
  min-width: 44px;
  flex-shrink: 0;
  border-right: 1px solid var(--cal-border);
}
.tt-day-cols {
  flex: 1;
  display: flex;
  position: relative;
  min-width: 0;
}
.tt-day-col {
  flex: 1;
  min-width: 0;
  border-right: 1px solid var(--cal-border);
  position: relative;
  height: calc(24 * 60px);
  background: var(--cal-panel);
}
.tt-day-col:nth-child(even) { background: var(--cal-panel-alt); }
.tt-header-row {
  display: flex;
  border-bottom: 1px solid var(--cal-border);
  background: var(--cal-header-bg);
  position: sticky;
  top: 0;
  z-index: 5;
}
.tt-header-spacer { width: 44px; min-width: 44px; flex-shrink: 0; border-right: 1px solid var(--cal-border); }
.tt-header-day {
  flex: 1;
  min-width: 0;
  text-align: center;
  padding: 8px 0;
  font-size: 0.64rem;
  font-weight: 700;
  color: var(--cal-muted);
  border-right: 1px solid var(--cal-border);
}

/* ---------- MODALS ---------- */
.cal-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.75);
  z-index: 99950;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
  overflow-y: auto;
}
.cal-modal-card {
  background: var(--cal-modal-bg, #141414);
  color: var(--cal-text, #f5f5f5);
  border: 1px solid var(--cal-border, #262626);
  border-radius: 16px;
  width: 100%;
  max-width: 430px;
  max-height: 92vh;
  overflow-y: auto;
  box-shadow: 0 16px 50px rgba(0,0,0,0.6);
  box-sizing: border-box;
}
.cal-modal-blue-header {
  background: #141414;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  position: sticky;
  top: 0;
  z-index: 5;
}
.cal-modal-blue-header h3 { margin: 0; font-size: 1.05rem; font-weight: 700; }
.cal-modal-blue-header button {
  background: transparent;
  border: none;
  color: #fff;
  font-weight: 700;
  font-size: 0.76rem;
  cursor: pointer;
  padding: 4px 6px;
}
.cal-modal-body { padding: 14px; }

.cal-form-label {
  display: block;
  font-size: 0.68rem;
  color: var(--cal-muted, #888);
  font-weight: 700;
  margin-bottom: 5px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}
.cal-form-input,
.cal-form-select,
.cal-form-textarea {
  width: 100%;
  background: var(--cal-input-bg, #0a0a0a);
  border: 1px solid var(--cal-border, #262626);
  border-radius: 8px;
  padding: 9px 11px;
  color: var(--cal-text, #fff);
  font-family: inherit;
  font-size: 0.88rem;
  outline: none;
  box-sizing: border-box;
}
.cal-form-input:focus,
.cal-form-select:focus,
.cal-form-textarea:focus { border-color: #2b8fd9; }
.cal-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
.cal-form-block { margin-bottom: 12px; }

.reminder-chips { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 6px; }
.reminder-chip {
  background: var(--cal-panel-alt, #1a1a1a);
  border: 1px solid var(--cal-border, #333);
  color: var(--cal-text, #ccc);
  border-radius: 20px;
  padding: 5px 11px;
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
}
.reminder-chip.active { background: #141414; border-color: #2b8fd9; color: #fff; }

.quick-pick-btn {
  display: block;
  width: 100%;
  text-align: left;
  padding: 15px 16px;
  background: var(--cal-modal-bg, #141414);
  border: none;
  border-bottom: 1px solid var(--cal-border, #333);
  color: var(--cal-text, #111);
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
}
.quick-pick-btn:hover { background: var(--cal-panel-alt, rgba(128,128,128,0.1)); }

.color-swatches { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 6px; }
.color-swatch {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid transparent;
  box-sizing: border-box;
}
.color-swatch.selected { border-color: #fff; box-shadow: 0 0 0 2px #2b8fd9; }

.detail-row { margin-bottom: 12px; }
.detail-label { font-size: 0.68rem; color: var(--cal-muted, #888); font-weight: 700; text-transform: uppercase; margin-bottom: 3px; }
.detail-value { font-size: 0.92rem; color: var(--cal-text, #f5f5f5); font-weight: 600; }
.detail-value.big { font-size: 1.02rem; font-weight: 700; }

/* ---------- MOBILE RESPONSIVE + NO HORIZONTAL OVERFLOW ---------- */
@media (max-width: 900px) {
  html, body, .app, .main-area {
    max-width: 100vw !important;
    overflow-x: hidden !important;
  }
  .content {
    padding: 6px 8px 76px 8px !important;
    width: 100% !important;
    max-width: 100vw !important;
    overflow-x: hidden !important;
    box-sizing: border-box !important;
  }

  .cal-shell {
    width: 100% !important;
    max-width: 100% !important;
    overflow-x: hidden !important;
    min-height: auto;
  }

  .cal-main-topbar {
    padding: 0 0 6px 0 !important;
  }
  .cal-drawer-btn {
    width: 32px !important;
    height: 32px !important;
    font-size: 1rem !important;
  }
  .toggle-btn {
    font-size: 0.78rem !important;
    padding: 5px 12px !important;
  }

  /* Month view fit all 7 days */
  .calendar-layout {
    flex-direction: column !important;
    gap: 10px !important;
    width: 100% !important;
  }
  .calendar-left, .calendar-right {
    width: 100% !important;
    min-width: 0 !important;
    max-width: 100% !important;
    padding: 10px !important;
    border-radius: 12px !important;
    box-sizing: border-box !important;
  }
  .cal-header { margin-bottom: 8px !important; }
  .cal-header h2 { font-size: 0.95rem !important; }
  .cal-nav-btn { width: 28px !important; height: 28px !important; font-size: 0.95rem !important; }

  .cal-grid {
    gap: 3px !important;
  }
  .cal-day-name {
    font-size: 0.54rem !important;
    padding: 2px 0 !important;
  }
  .cal-cell {
    min-height: 42px !important;
    height: 42px !important;
    border-radius: 7px !important;
    min-width: 0 !important;
  }
  .cal-date-num {
    width: 26px !important;
    height: 26px !important;
    font-size: 0.72rem !important;
  }

  /* Week view fit all 7 days and no wide overflow */
  .week-split-layout {
    flex-direction: column !important;
    height: auto !important;
    gap: 10px !important;
    width: 100% !important;
    max-width: 100% !important;
  }
  .week-right-panel { display: none !important; }
  .week-left-panel {
    flex: none !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    border-radius: 12px !important;
  }
  .week-header { padding: 8px 8px !important; }
  .week-date-range { font-size: 0.9rem !important; min-width: 100px !important; }
  .nav-arrow { width: 28px !important; height: 28px !important; font-size: 0.95rem !important; }

  .week-grid-scroll-area {
    max-height: 65vh !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    width: 100% !important;
    max-width: 100% !important;
  }
  .week-day-headers {
    display: grid !important;
    grid-template-columns: 40px repeat(7, minmax(0, 1fr)) !important;
    min-width: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
  }
  .corner-spacer { width: 40px !important; min-width: 40px !important; }
  .header-col { font-size: 0.54rem !important; padding: 5px 0 !important; min-width: 0 !important; }
  .header-col .date-num { font-size: 0.86rem !important; }

  .week-grid-body {
    display: grid !important;
    grid-template-columns: 40px 1fr !important;
    min-width: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
  }
  .week-time-axis { width: 40px !important; min-width: 40px !important; }
  .time-label { font-size: 0.5rem !important; padding-right: 3px !important; }
  .week-columns {
    display: grid !important;
    grid-template-columns: repeat(7, minmax(0, 1fr)) !important;
    min-width: 0 !important;
    width: 100% !important;
  }
  .week-day-col { min-width: 0 !important; }
  .week-event-block { padding: 2px 2px !important; font-size: 0.48rem !important; border-radius: 4px !important; }
  .week-event-block .event-time { font-size: 0.42rem !important; }

  .fab-btn {
    width: 44px !important;
    height: 44px !important;
    font-size: 1.5rem !important;
    bottom: 12px !important;
    right: 12px !important;
    border-radius: 14px !important;
  }
  .pending-pill-btn {
    bottom: 8px !important;
    padding: 7px 14px !important;
    font-size: 0.62rem !important;
  }

  .cal-form-row { grid-template-columns: 1fr !important; }
  .cal-modal-card { max-height: 94vh; }
}
</style>
`;

if (!document.getElementById('chrono-calendar-css')) {
    document.head.insertAdjacentHTML('beforeend', weekCSS);
}

/* ============================================================
   FIX THEME SWITCH (SYNC html[data-theme] + body.light-mode)
   ============================================================ */
(function initThemeFix() {
    function applyChronoTheme(theme) {
        const t = (theme === 'light') ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', t);
        if (document.body) {
            document.body.setAttribute('data-theme', t);
            document.body.classList.toggle('light-mode', t === 'light');
            document.body.classList.toggle('dark-mode', t === 'dark');
        }
        try { localStorage.setItem('goldenPlanTheme', t); } catch (e) {}
        document.querySelectorAll('#themeToggle, .theme-toggle, [onclick*="toggleTheme"], [onclick*="Theme"]').forEach(btn => {
            if (btn.textContent && (btn.textContent.includes('â˜€') || btn.textContent.includes('ðŸŒ™'))) {
                btn.textContent = (t === 'light') ? 'ðŸŒ™' : 'â˜€ï¸';
            }
        });
    }

    window.applyChronoTheme = applyChronoTheme;
    window.toggleTheme = function() {
        const current = document.documentElement.getAttribute('data-theme') ||
            (document.body.classList.contains('light-mode') ? 'light' : 'dark');
        const next = (current === 'light') ? 'dark' : 'light';
        applyChronoTheme(next);
    };
    window.forceThemeToggle = window.toggleTheme;

    const saved = (function() {
        try { return localStorage.getItem('goldenPlanTheme') || 'dark'; } catch (e) { return 'dark'; }
    })();
    applyChronoTheme(saved);

    document.addEventListener('DOMContentLoaded', () => {
        applyChronoTheme(document.documentElement.getAttribute('data-theme') || saved);
    });
})();

/* ============================================================
   STATE
   ============================================================ */
let calCurrentDate = new Date();
let currentWeekOffset = 0;
let calEvents = [];
let calTimetable = [];
let calSubjects = [];
let selectedSchoolView = 'month';
let lastCalendarMainView = 'month';
let calSelectedDay = null;
let calDrawerOpen = false;
let calSearchQuery = '';
let calSearchOpen = false;
let attachedUid = null;
let _eventFormReminders = [];
let _editingEventId = null;
let _editingTimetableId = null;
let _editingSubjectId = null;
let _timetableReminders = [];
let _pendingTimer = null;

const REMINDER_OPTIONS = [
    'On time',
    '10 minutes before',
    '15 minutes before',
    '30 minutes before',
    '1 hour before',
    '2 hours before'
];

const TT_REMINDER_OPTIONS = [
    '10 minutes before',
    '15 minutes before',
    '30 minutes before',
    '1 hour before',
    '2 hours before',
    'Alert if late'
];

const COLOR_PRESETS = [
    '#ef4444', '#f97316', '#eab308', '#22c55e',
    '#14b8a6', '#3b82f6', '#6366f1', '#8b5cf6',
    '#ec4899', '#8b5a42', '#6b7280', '#ff8c00'
];

/* ============================================================
   HELPERS
   ============================================================ */
function getUid() {
    return (auth && auth.currentUser && auth.currentUser.uid) ? auth.currentUser.uid : null;
}

function normalizeCollection(val) {
    if (!val) return [];
    if (Array.isArray(val)) {
        return val.filter(Boolean).map((item, idx) => ({
            id: item && item.id ? String(item.id) : String(idx),
            ...item
        }));
    }
    if (typeof val === 'object') {
        return Object.entries(val)
            .filter(([, v]) => v)
            .map(([k, v]) => ({
                ...v,
                id: (v && v.id) ? String(v.id) : k
            }));
    }
    return [];
}

function pad2(n) { return String(n).padStart(2, '0'); }

function toLocalDateStr(d) {
    const dt = d instanceof Date ? d : new Date(d);
    if (isNaN(dt)) return '';
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
}

function formatTimeHHMM(str) {
    if (!str) return '';
    return String(str).slice(0, 5);
}

function formatHHMM(t) {
    if (!t) return '';
    const p = String(t).split(':');
    if (p.length < 2) return t;
    return `${pad2(parseInt(p[0], 10) || 0)}h${pad2(parseInt(p[1], 10) || 0)}`;
}

function getEventDateObj(e) {
    if (!e) return new Date(0);
    if (e.date) {
        const d = new Date(e.date + 'T' + (e.startTime ? e.startTime.slice(0, 5) : '00:00'));
        if (!isNaN(d)) return d;
    }
    if (e.deadline) {
        const d = new Date(e.deadline);
        if (!isNaN(d)) return d;
    }
    return new Date(0);
}

function getEventDateStr(e) {
    const d = getEventDateObj(e);
    return toLocalDateStr(d);
}

function getEventStartTimeStr(e) {
    if (e && e.startTime) return formatTimeHHMM(e.startTime);
    const d = getEventDateObj(e);
    if (isNaN(d)) return '';
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function getEventEndTimeStr(e) {
    if (e && e.endTime) return formatTimeHHMM(e.endTime);
    return '';
}

function timeToMinutes(t) {
    if (!t) return 0;
    const parts = String(t).split(':');
    return (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0);
}

function isAssessmentEvent(e) {
    if (!e) return false;
    if (e.type && /exam|test|quiz/i.test(e.type)) return true;
    if (/test|exam|quiz|assessment/i.test(e.title || '')) return true;
    if (e.module && e.module !== 'General') return true;
    return false;
}

function getEventColor(e) {
    if (e && e.type) {
        if (e.type === 'Exam') return '#ef4444';
        if (e.type === 'Semester Test') return '#f97316';
        if (e.type === 'Quiz') return '#eab308';
    }
    if (e && e.color) return e.color;
    if (isAssessmentEvent(e)) return '#ef4444';
    return '#8b5a42';
}

function isSchoolViewActive() {
    const el = document.getElementById('view-school-calendar');
    return !!(el && el.classList.contains('active'));
}

function showToast(msg) {
    let t = document.getElementById('chronoCalToast');
    if (!t) {
        t = document.createElement('div');
        t.id = 'chronoCalToast';
        t.style.cssText = 'position:fixed;bottom:78px;left:50%;transform:translateX(-50%);background:#1f5f8f;color:#fff;padding:9px 14px;border-radius:10px;font-size:0.78rem;font-weight:600;z-index:99999;box-shadow:0 6px 20px rgba(0,0,0,0.4);max-width:90vw;text-align:center;';
        document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(window._calToastTimer);
    window._calToastTimer = setTimeout(() => { t.style.display = 'none'; }, 2200);
}

/* ============================================================
   FIREBASE LISTENERS
   ============================================================ */
function attachCalendarListeners(uid) {
    if (!uid || attachedUid === uid) return;
    attachedUid = uid;

    onValue(ref(db, `users/${uid}/events`), (snapshot) => {
        calEvents = normalizeCollection(snapshot.val());
        window.appEvents = calEvents;
        if (isSchoolViewActive()) rerenderCurrentSchoolView();
        scheduleReminderCheck();
    });

    onValue(ref(db, `users/${uid}/timetable`), (snapshot) => {
        calTimetable = normalizeCollection(snapshot.val());
        if (isSchoolViewActive()) rerenderCurrentSchoolView();
        scheduleReminderCheck();
    });

    onValue(ref(db, `users/${uid}/modules`), (snapshot) => {
        calSubjects = normalizeCollection(snapshot.val());
        if (isSchoolViewActive()) rerenderCurrentSchoolView();
    });
}

onAuthStateChanged(auth, (user) => {
    if (user) {
        attachCalendarListeners(user.uid);
    } else {
        attachedUid = null;
        calEvents = [];
        calTimetable = [];
        calSubjects = [];
    }
});

if (auth && auth.currentUser) {
    attachCalendarListeners(auth.currentUser.uid);
}

/* ============================================================
   PERSISTENCE
   ============================================================ */
async function saveEvent(ev) {
    const uid = getUid();
    if (!uid) { showToast('Not signed in'); return; }
    try { await set(ref(db, `users/${uid}/events/${ev.id}`), ev); }
    catch (err) { console.error('Save event failed:', err); showToast('Could not save event'); }
}

async function deleteEvent(id) {
    const uid = getUid();
    if (!uid) return;
    try { await set(ref(db, `users/${uid}/events/${id}`), null); }
    catch (err) { console.error('Delete event failed:', err); }
}

async function saveTimetableClass(cls) {
    const uid = getUid();
    if (!uid) { showToast('Not signed in'); return; }
    try { await set(ref(db, `users/${uid}/timetable/${cls.id}`), cls); }
    catch (err) { console.error('Save timetable failed:', err); showToast('Could not save class'); }
}

async function deleteTimetableClass(id) {
    const uid = getUid();
    if (!uid) return;
    try { await set(ref(db, `users/${uid}/timetable/${id}`), null); }
    catch (err) { console.error('Delete timetable failed:', err); }
}

async function saveSubject(subject) {
    const uid = getUid();
    if (!uid) { showToast('Not signed in'); return; }
    try { await set(ref(db, `users/${uid}/modules/${subject.id}`), subject); }
    catch (err) { console.error('Save subject failed:', err); showToast('Could not save subject'); }
}

async function deleteSubject(id) {
    const uid = getUid();
    if (!uid) return;
    try { await set(ref(db, `users/${uid}/modules/${id}`), null); }
    catch (err) { console.error('Delete subject failed:', err); }
}

/* ============================================================
   DRAWER / SUB-NAVIGATION
   ============================================================ */
window.toggleCalDrawer = function() {
    calDrawerOpen = !calDrawerOpen;
    rerenderCurrentSchoolView();
};

window.openAllEventsView = function() {
    if (selectedSchoolView !== 'events') {
        lastCalendarMainView = (selectedSchoolView === 'week') ? 'week' : 'month';
    }
    calDrawerOpen = false;
    selectedSchoolView = 'events';
    renderAllEventsInternal();
};

window.openSubjectsView = function() {
    calDrawerOpen = false;
    selectedSchoolView = 'subjects';
    renderSubjectsInternal();
};

window.openTimetableView = function() {
    calDrawerOpen = false;
    selectedSchoolView = 'timetable';
    renderTimetableInternal();
};

window.calGoBack = function() {
    calDrawerOpen = false;
    selectedSchoolView = lastCalendarMainView || 'month';
    if (selectedSchoolView === 'week') renderWeekViewInternal();
    else renderMonthViewInternal();
};

function getDrawerHTML() {
    return '';
    if (!calDrawerOpen) return '';
    return `
        <div class="cal-drawer-overlay" onclick="if(event.target===this){window.toggleCalDrawer();}">
            <div class="cal-drawer-panel" onclick="event.stopPropagation()">
                <div style="font-weight:800;font-size:1rem;margin-bottom:14px;">Student Calendar</div>
                <div class="cal-drawer-item" onclick="window.openAllEventsView()">
                    <span>ðŸ“…</span> <span>All events</span> <span class="dot"></span>
                </div>
                <div class="cal-drawer-item" onclick="window.openSubjectsView()">
                    <span>ðŸ“˜</span> <span>Subjects</span>
                </div>
                <div class="cal-drawer-item" onclick="window.openTimetableView()">
                    <span>ðŸ•’</span> <span>Timetable</span>
                </div>
                <div class="cal-drawer-item" onclick="window.renderWeekView()">
                    <span>ðŸ“Š</span> <span>Week view</span>
                </div>
                <div class="cal-drawer-item" onclick="window.renderSchoolCalendar()">
                    <span>ðŸ—“ï¸</span> <span>Calendar (Month)</span>
                </div>
                <div class="cal-drawer-item" onclick="window.toggleCalDrawer()" style="border-bottom:none;margin-top:12px;color:#ef4444;">
                    âœ• Close
                </div>
            </div>
        </div>
    `;
}

function getMainTopbarHTML(activeTab) {
    return `
        <div class="cal-main-topbar" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
            <div class="view-toggle">
                <button class="toggle-btn ${activeTab === 'week' ? 'active' : ''}" onclick="window.renderWeekView()">Week</button>
                <button class="toggle-btn ${activeTab === 'month' ? 'active' : ''}" onclick="window.renderSchoolCalendar()">Calendar</button>
            </div>
            <div class="view-toggle">
                <button class="toggle-btn" onclick="window.openAllEventsView()">All Events</button>
                <button class="toggle-btn" onclick="window.openSubjectsView()">Modules</button>
                <button class="toggle-btn" onclick="window.openTimetableView()">Timetable</button>
            </div>
        </div>
    `;
}

function getBinderIconHTML(text) {
    return `
        <div class="empty-state-wrap">
            <div class="empty-state-icon">
                <svg class="checkmark-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
            </div>
            <div class="empty-state-text">${text || 'No pending event'}</div>
        </div>
    `;
}

/* ============================================================
   1. MONTH VIEW
   ============================================================ */
export function renderSchoolCalendar() {
    calDrawerOpen = false;
    selectedSchoolView = 'month';
    renderMonthViewInternal();
}

function renderMonthViewInternal() {
    const container = document.getElementById('view-school-calendar');
    if (!container) return;

    const events = calEvents;
    const year = calCurrentDate.getFullYear();
    const month = calCurrentDate.getMonth();
    const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const now = new Date();

    let rawFirstDay = new Date(year, month, 1).getDay();
    let firstDay = (rawFirstDay === 0) ? 6 : rawFirstDay - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let gridHTML = `
        ${getMainTopbarHTML('month')}
        <div class="calendar-layout">
            <div class="calendar-left panel">
                <div class="cal-header">
                    <button class="cal-nav-btn" onclick="changeSchoolMonth(-1)">&lsaquo;</button>
                    <h2>${monthNames[month]} ${year}</h2>
                    <button class="cal-nav-btn" onclick="changeSchoolMonth(1)">&rsaquo;</button>
                </div>
                <div class="cal-grid">
                    <div class="cal-day-name">Mon</div><div class="cal-day-name">Tue</div>
                    <div class="cal-day-name">Wed</div><div class="cal-day-name">Thu</div>
                    <div class="cal-day-name">Fri</div><div class="cal-day-name">Sat</div>
                    <div class="cal-day-name">Sun</div>
    `;

    for (let i = 0; i < firstDay; i++) gridHTML += `<div class="cal-cell cal-empty"></div>`;

    for (let d = 1; d <= daysInMonth; d++) {
        const isToday = d === now.getDate() && month === now.getMonth() && year === now.getFullYear();
        const isSelected = calSelectedDay === d;

        const dayEvents = events.filter(e => {
            const eDate = getEventDateObj(e);
            return eDate.getDate() === d && eDate.getMonth() === month && eDate.getFullYear() === year;
        });

        let circleStyle = '';
        let cellBgStyle = '';

        if (dayEvents.length > 0) {
            const upcomingEv = dayEvents.find(e => getEventDateObj(e) >= new Date(now.getFullYear(), now.getMonth(), now.getDate()));
            const targetEvent = upcomingEv || dayEvents[0];
            const c = getEventColor(targetEvent);
            const isAssess = isAssessmentEvent(targetEvent);
            const bw = isAssess ? '3px' : '2px';
            circleStyle = `style="border:${bw} solid ${c};color:#fff;${!upcomingEv ? 'opacity:0.6;' : ''}${isSelected ? 'background:'+c+'33;' : ''}"`;
            cellBgStyle = `style="background:${c}18;border-color:${isSelected ? '#ff8c00' : 'var(--cal-border)'};"`;
        } else if (isSelected) {
            cellBgStyle = `style="border-color:#ff8c00;"`;
        }

        gridHTML += `
            <div class="cal-cell ${isToday ? 'cal-today' : ''}" ${cellBgStyle} onclick="window.selectMonthDay(${d})">
                <div class="cal-date-num" ${circleStyle}>${d}</div>
            </div>
        `;
    }
    gridHTML += `</div></div>`;

    let listHTML = `
        <div class="calendar-right panel">
            <div class="cal-list-header" style="display:flex;justify-content:space-between;align-items:center;">
                <div>
                    <h3>Events</h3>
                    <p>${monthNames[month]} ${year}${calSelectedDay ? ' &middot; Day ' + calSelectedDay : ''}</p>
                </div>
                ${calSelectedDay ? `<button onclick="window.clearMonthDay()" style="background:none;border:none;color:#ff8c00;cursor:pointer;font-size:0.72rem;font-weight:700;">Clear</button>` : ''}
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:12px;">
    `;

    let monthEvents = events.filter(e => {
        const eDate = getEventDateObj(e);
        return eDate.getMonth() === month && eDate.getFullYear() === year;
    });
    if (calSelectedDay) {
        monthEvents = monthEvents.filter(e => getEventDateObj(e).getDate() === calSelectedDay);
    }
    monthEvents.sort((a, b) => getEventDateObj(a) - getEventDateObj(b));

    if (monthEvents.length === 0) {
        listHTML += `<div class="cal-empty-msg">No events ${calSelectedDay ? 'on this day' : 'this month'}</div>`;
    } else {
        monthEvents.forEach(e => {
            const d = getEventDateObj(e);
            const dateStr = d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
            const c = getEventColor(e);
            listHTML += `
                <div class="cal-event-row" style="border-left:3px solid ${c};padding-left:9px;" onclick="window.openEventDetailById('${e.id}')">
                    <div style="font-size:0.7rem;color:var(--cal-muted);">${dateStr}${e.startTime ? ' &middot; ' + formatTimeHHMM(e.startTime) : ''}</div>
                    <div class="cal-event-title">${escapeHtml(e.title || 'Event')}</div>
                    <div class="cal-event-module" style="color:${c};">${escapeHtml(e.module || e.subject || e.type || 'General')}</div>
                </div>
            `;
        });
    }
    listHTML += `</div></div></div>`;

    container.innerHTML = `
        <div class="cal-shell">
            ${gridHTML}
            ${listHTML}
            ${getDrawerHTML()}
            <button class="fab-btn" title="Add Event" onclick="window.openQuickAddPicker()">+</button>
        </div>
    `;
}

window.selectMonthDay = function(day) {
    calSelectedDay = (calSelectedDay === day) ? null : day;
    renderMonthViewInternal();
};
window.clearMonthDay = function() {
    calSelectedDay = null;
    renderMonthViewInternal();
};
window.changeSchoolMonth = function(dir) {
    calCurrentDate.setMonth(calCurrentDate.getMonth() + dir);
    calSelectedDay = null;
    renderMonthViewInternal();
};

/* ============================================================
   2. WEEK VIEW
   ============================================================ */
export function renderWeekView() {
    calDrawerOpen = false;
    selectedSchoolView = 'week';
    renderWeekViewInternal();
}

function renderWeekViewInternal() {
    const container = document.getElementById('view-school-calendar');
    if (!container) return;

    const today = new Date();
    const currentDay = today.getDay() === 0 ? 6 : today.getDay() - 1;

    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - currentDay + (currentWeekOffset * 7));
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const monthNamesShort = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const dateRangeStr = `${monthNamesShort[startOfWeek.getMonth()]} ${startOfWeek.getDate()} â€“ ${monthNamesShort[endOfWeek.getMonth()]} ${endOfWeek.getDate()}`;

    let timeAxisHTML = '';
    for (let i = 0; i < 24; i++) {
        timeAxisHTML += `<div class="time-label">${pad2(i)}:00</div>`;
    }

    let columnsHTML = '';
    let headersHTML = `<div class="corner-spacer"></div>`;
    const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    for (let d = 0; d < 7; d++) {
        const loopDate = new Date(startOfWeek);
        loopDate.setDate(startOfWeek.getDate() + d);
        const isToday = loopDate.toDateString() === today.toDateString();

        headersHTML += `
            <div class="header-col ${isToday ? 'today' : ''}">
                ${daysOfWeek[d]}
                <span class="date-num">${loopDate.getDate()}</span>
            </div>
        `;

        let eventsInDay = '';
        for (let i = 0; i < 24; i++) {
            eventsInDay += `<div class="hour-line" style="top:${i * 60}px;"></div>`;
        }

        const ttForDay = calTimetable.filter(c => Number(c.dayIndex) === d);
        ttForDay.forEach(c => {
            const startMin = timeToMinutes(c.startTime || '08:00');
            let endMin = timeToMinutes(c.endTime || '09:00');
            if (endMin <= startMin) endMin = startMin + 60;
            const topPx = startMin;
            const durationPx = Math.max(30, endMin - startMin);
            const col = c.color || '#22c55e';

            eventsInDay += `
                <div class="week-event-block" style="top:${topPx}px;height:${durationPx}px;--event-color:${col};" onclick="window.openTimetableModal('${c.id}')">
                    <div class="event-time">${formatTimeHHMM(c.startTime)} - ${formatTimeHHMM(c.endTime)}</div>
                    <div>${escapeHtml(c.title || c.subject || 'Class')}</div>
                </div>
            `;
        });

        const dayEvents = calEvents.filter(e => {
            const ed = getEventDateObj(e);
            return ed.getFullYear() === loopDate.getFullYear() &&
                   ed.getMonth() === loopDate.getMonth() &&
                   ed.getDate() === loopDate.getDate();
        });

        dayEvents.forEach(e => {
            const startStr = getEventStartTimeStr(e);
            const endStr = getEventEndTimeStr(e);
            const startMin = timeToMinutes(startStr || '08:00');
            let endMin = endStr ? timeToMinutes(endStr) : startMin + 60;
            if (endMin <= startMin) endMin = startMin + 60;
            const topPx = startMin;
            const durationPx = Math.max(28, endMin - startMin);
            const col = getEventColor(e);

            eventsInDay += `
                <div class="week-event-block" style="top:${topPx}px;height:${durationPx}px;--event-color:${col};opacity:${e.completed ? '0.55' : '1'};" onclick="window.openEventDetailById('${e.id}')">
                    <div class="event-time">${startStr ? formatTimeHHMM(startStr) + (endStr ? ' - ' + formatTimeHHMM(endStr) : '') : ''}</div>
                    <div>${escapeHtml(e.title || 'Event')}</div>
                </div>
            `;
        });

        let currentTimeLine = '';
        if (isToday) {
            const nowTopPx = (today.getHours() * 60) + today.getMinutes();
            currentTimeLine = `
                <div class="current-time-line" style="top:${nowTopPx}px;">
                    <div class="current-time-dot"></div>
                </div>
            `;
        }

        columnsHTML += `
            <div class="week-day-col ${isToday ? 'today-col' : ''}">
                ${eventsInDay}
                ${currentTimeLine}
            </div>
        `;
    }

    const weekEvents = calEvents.filter(e => {
        const ed = getEventDateObj(e);
        return ed >= startOfWeek && ed <= endOfWeek;
    }).sort((a, b) => getEventDateObj(a) - getEventDateObj(b));

    const pendingCount = weekEvents.filter(e => !e.completed).length;
    const pillText = pendingCount > 0
        ? `${pendingCount} PENDING EVENT${pendingCount > 1 ? 'S' : ''}`
        : 'NO PENDING EVENT';

    let rightListHTML = '';
    if (weekEvents.length === 0) {
        rightListHTML = getBinderIconHTML('No pending event');
    } else {
        weekEvents.forEach(e => {
            const d = getEventDateObj(e);
            const dayShort = d.toLocaleDateString('en-US', { weekday: 'short' });
            const dateStr = d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
            const tStr = getEventStartTimeStr(e);
            const col = getEventColor(e);
            rightListHTML += `
                <div class="right-event-row" style="--event-color:${col};" onclick="window.openEventDetailById('${e.id}')">
                    <div>
                        <div class="ret-time">${dayShort} ${dateStr}${tStr ? ' &middot; ' + formatHHMM(e.startTime || tStr) : ''}</div>
                        <div class="ret-title">${escapeHtml(e.title || 'Event')}</div>
                        <div class="ret-sub">${escapeHtml(e.module || e.subject || e.type || 'General')}</div>
                    </div>
                </div>
            `;
        });
    }

    container.innerHTML = `
        <div class="cal-shell">
            ${getMainTopbarHTML('week')}

            <div class="week-split-layout">
                <div class="week-left-panel">
                    <div class="week-header">
                        <div class="week-header-left">
                            <button class="nav-arrow" id="btn-prev-week">>Settings</button>
                            <div class="week-date-range">${dateRangeStr}</div>
                            <button class="nav-arrow" id="btn-next-week">&rsaquo;</button>
                        </div>
                    </div>

                    <div class="week-grid-scroll-area" id="week-scroll-container">
                        <div class="week-day-headers">${headersHTML}</div>
                        <div class="week-grid-body">
                            <div class="week-time-axis">${timeAxisHTML}</div>
                            <div class="week-columns">${columnsHTML}</div>
                        </div>
                    </div>

                    <button class="pending-pill-btn" onclick="window.openAllEventsView()">${pillText}</button>
                </div>

                <div class="week-right-panel">
                    <div class="right-panel-header">
                        <h3>Events</h3>
                        <p>${dateRangeStr}</p>
                    </div>
                    <div class="right-panel-body">${rightListHTML}</div>
                </div>
            </div>

            ${getDrawerHTML()}
            <button class="fab-btn" title="Add Event" onclick="window.openQuickAddPicker()">+</button>
        </div>
    `;

    setTimeout(() => {
        const sc = document.getElementById('week-scroll-container');
        if (sc) sc.scrollTop = 7 * 60;
    }, 40);

    const prevBtn = document.getElementById('btn-prev-week');
    const nextBtn = document.getElementById('btn-next-week');
    if (prevBtn) prevBtn.addEventListener('click', () => window.changeWeek(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => window.changeWeek(1));
}

window.changeWeek = function(dir) {
    currentWeekOffset += dir;
    renderWeekViewInternal();
};

export function renderCalendar() {
    renderSchoolCalendar();
}

/* ============================================================
   QUICK ADD PICKER
   ============================================================ */
window.openQuickAddPicker = function() {
    removeModal('quickAddModal');
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const todayStr = toLocalDateStr(today);
    const tomorrowStr = toLocalDateStr(tomorrow);

    const html = `
        <div id="quickAddModal" class="cal-modal-overlay" onclick="if(event.target===this)window.closeCalModal('quickAddModal')">
            <div class="cal-modal-card" style="max-width:340px;">
                <button class="quick-pick-btn" onclick="window.closeCalModal('quickAddModal');window.openEventFormModal('${todayStr}')">Today</button>
                <button class="quick-pick-btn" onclick="window.closeCalModal('quickAddModal');window.openEventFormModal('${tomorrowStr}')">Tomorrow</button>
                <button class="quick-pick-btn" onclick="window.closeCalModal('quickAddModal');window.openEventFormModal('')" style="border-bottom:none;">Other</button>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);
};

/* ============================================================
   EVENT FORM MODAL
   ============================================================ */
window.openEventFormModal = function(defaultDateStr, eventId) {
    removeModal('eventFormModal');
    _editingEventId = eventId || null;

    const existing = eventId ? calEvents.find(e => e.id === eventId) : null;
    const todayStr = toLocalDateStr(new Date());
    const dateVal = existing ? (existing.date || getEventDateStr(existing)) : (defaultDateStr || todayStr);
    const startVal = existing ? (getEventStartTimeStr(existing) || '08:00') : '08:00';
    const endVal = existing ? getEventEndTimeStr(existing) : '';
    const typeVal = existing && existing.type ? existing.type : 'Other';
    const titleVal = existing ? (existing.title || '') : '';
    const subjectVal = existing ? (existing.subject || existing.module || '') : '';
    const descVal = existing ? (existing.description || '') : '';
    const colorVal = existing ? getEventColor(existing) : '#8b5a42';
    const repeatVal = existing && existing.repeat ? existing.repeat : 'Does not repeat';

    _eventFormReminders = existing && Array.isArray(existing.reminders)
        ? [...existing.reminders]
        : [];

    const subjectOptions = [`<option value="">Optional</option>`]
        .concat(calSubjects.map(s => {
            const name = s.code || s.name || s.title || '';
            const full = s.fullName || s.name || '';
            return `<option value="${escapeAttr(name)}" ${subjectVal === name || subjectVal === full ? 'selected' : ''}>${escapeHtml(name)}${full && full !== name ? ' - ' + escapeHtml(full) : ''}</option>`;
        }))
        .join('');

    const html = `
        <div id="eventFormModal" class="cal-modal-overlay" onclick="if(event.target===this)window.closeCalModal('eventFormModal')">
            <div class="cal-modal-card">
                <div class="cal-modal-blue-header">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <button onclick="window.closeCalModal('eventFormModal')">â†</button>
                        <h3>${existing ? 'Event' : 'New event'}</h3>
                    </div>
                    <button onclick="window.saveEventForm()">SAVE</button>
                </div>
                <div class="cal-modal-body">
                    <div class="cal-form-block">
                        <label class="cal-form-label">Event name</label>
                        <input id="evFormTitle" class="cal-form-input" type="text" value="${escapeAttr(titleVal)}" placeholder="e.g. Aws, Quiz 3, Study session">
                    </div>

                    <div class="cal-form-row">
                        <div>
                            <label class="cal-form-label">Date</label>
                            <input id="evFormDate" class="cal-form-input" type="date" value="${escapeAttr(dateVal)}">
                        </div>
                        <div>
                            <label class="cal-form-label">Time</label>
                            <input id="evFormStart" class="cal-form-input" type="time" value="${escapeAttr(startVal)}">
                        </div>
                    </div>

                    <div class="cal-form-block">
                        <button type="button" id="evAddEndBtn" onclick="window.toggleEventEndTime()" style="background:none;border:none;color:var(--cal-muted);font-size:0.76rem;cursor:pointer;padding:0;">${endVal ? 'End time' : '+ Add end time?'}</button>
                        <div id="evEndTimeWrap" style="margin-top:8px;display:${endVal ? 'block' : 'none'};">
                            <label class="cal-form-label">End time</label>
                            <input id="evFormEnd" class="cal-form-input" type="time" value="${escapeAttr(endVal)}">
                        </div>
                    </div>

                    <div class="cal-form-block">
                        <label class="cal-form-label">Repeat</label>
                        <select id="evFormRepeat" class="cal-form-select">
                            <option value="Does not repeat" ${repeatVal === 'Does not repeat' ? 'selected' : ''}>Does not repeat</option>
                            <option value="Daily" ${repeatVal === 'Daily' ? 'selected' : ''}>Daily</option>
                            <option value="Weekly" ${repeatVal === 'Weekly' ? 'selected' : ''}>Weekly</option>
                            <option value="Monthly" ${repeatVal === 'Monthly' ? 'selected' : ''}>Monthly</option>
                        </select>
                    </div>

                    <div class="cal-form-block">
                        <label class="cal-form-label">Subject</label>
                        <select id="evFormSubject" class="cal-form-select">${subjectOptions}</select>
                    </div>

                    <div class="cal-form-block">
                        <label class="cal-form-label">Type</label>
                        <select id="evFormType" class="cal-form-select" onchange="window.updateEventFormTypeColor()">
                            <option value="Exam" ${typeVal === 'Exam' ? 'selected' : ''}>Exam</option>
                            <option value="Semester Test" ${typeVal === 'Semester Test' ? 'selected' : ''}>Semester Test</option>
                            <option value="Quiz" ${typeVal === 'Quiz' ? 'selected' : ''}>Quiz</option>
                            <option value="Other" ${typeVal === 'Other' || !typeVal ? 'selected' : ''}>Other</option>
                        </select>
                    </div>

                    <div class="cal-form-block">
                        <label class="cal-form-label">Color</label>
                        <div style="display:flex;align-items:center;gap:10px;">
                            <input id="evFormColor" type="color" value="${escapeAttr(colorVal)}" style="width:44px;height:36px;border-radius:8px;border:1px solid var(--cal-border);background:var(--cal-input-bg);padding:3px;cursor:pointer;flex-shrink:0;">
                            <div class="color-swatches">
                                ${COLOR_PRESETS.map(c => `<span class="color-swatch" style="background:${c}" onclick="document.getElementById('evFormColor').value='${c}'"></span>`).join('')}
                            </div>
                        </div>
                    </div>

                    <div class="cal-form-block">
                        <label class="cal-form-label">Description</label>
                        <textarea id="evFormDesc" class="cal-form-textarea" rows="2" placeholder="Optional details...">${escapeHtml(descVal)}</textarea>
                    </div>

                    <div class="cal-form-block">
                        <label class="cal-form-label">Reminders / Alarm</label>
                        <div class="reminder-chips">
                            ${REMINDER_OPTIONS.map(r => `<span class="reminder-chip ${_eventFormReminders.includes(r) ? 'active' : ''}" onclick="window.toggleEventFormReminder('${escapeAttr(r)}', this)">${r}</span>`).join('')}
                        </div>
                    </div>

                    ${existing ? `<button onclick="window.deleteEventFromForm('${existing.id}')" style="width:100%;margin-top:8px;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.5);color:#ef4444;padding:10px;border-radius:8px;font-weight:700;cursor:pointer;">Delete event</button>` : ''}
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', html);
    window.updateEventFormTypeColor();
};

window.toggleEventEndTime = function() {
    const wrap = document.getElementById('evEndTimeWrap');
    const btn = document.getElementById('evAddEndBtn');
    if (!wrap) return;
    const showing = wrap.style.display !== 'none';
    wrap.style.display = showing ? 'none' : 'block';
    if (btn) btn.textContent = showing ? '+ Add end time?' : 'End time';
};

window.updateEventFormTypeColor = function() {
    const type = document.getElementById('evFormType')?.value || 'Other';
    const colorInput = document.getElementById('evFormColor');
    if (!colorInput) return;
    if (type === 'Exam') colorInput.value = '#ef4444';
    else if (type === 'Semester Test') colorInput.value = '#f97316';
    else if (type === 'Quiz') colorInput.value = '#eab308';
};

window.toggleEventFormReminder = function(rem, el) {
    const idx = _eventFormReminders.indexOf(rem);
    if (idx >= 0) _eventFormReminders.splice(idx, 1);
    else _eventFormReminders.push(rem);
    if (el) el.classList.toggle('active', _eventFormReminders.includes(rem));
};

window.saveEventForm = function() {
    const title = (document.getElementById('evFormTitle')?.value || '').trim();
    const date = document.getElementById('evFormDate')?.value || '';
    const startTime = document.getElementById('evFormStart')?.value || '08:00';
    const endWrapVisible = document.getElementById('evEndTimeWrap')?.style.display !== 'none';
    const endTime = endWrapVisible ? (document.getElementById('evFormEnd')?.value || '') : '';
    const repeat = document.getElementById('evFormRepeat')?.value || 'Does not repeat';
    const subject = document.getElementById('evFormSubject')?.value || '';
    const type = document.getElementById('evFormType')?.value || 'Other';
    const colorInput = document.getElementById('evFormColor')?.value || '#8b5a42';
    const description = (document.getElementById('evFormDesc')?.value || '').trim();

    if (!title) { alert('Please enter an event name.'); return; }
    if (!date) { alert('Please choose a date.'); return; }

    const existing = _editingEventId ? calEvents.find(e => e.id === _editingEventId) : null;
    const id = existing ? existing.id : ('ev_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7));

    let color = colorInput;
    if (type === 'Exam') color = '#ef4444';
    else if (type === 'Semester Test') color = '#f97316';
    else if (type === 'Quiz') color = '#eab308';

    const deadline = `${date}T${startTime || '08:00'}`;

    const ev = {
        ...(existing || {}),
        id,
        title,
        subject,
        module: subject || existing?.module || 'General',
        date,
        startTime,
        endTime,
        deadline,
        color,
        type,
        description,
        reminders: [..._eventFormReminders],
        repeat,
        completed: existing ? !!existing.completed : false,
        isCustomEvent: true,
        updatedAt: Date.now()
    };

    if (existing) {
        calEvents = calEvents.map(e => e.id === id ? ev : e);
    } else {
        calEvents = [...calEvents, ev];
    }
    window.appEvents = calEvents;

    saveEvent(ev).then(() => {
        removeModal('eventFormModal');
        _editingEventId = null;
        rerenderCurrentSchoolView();
        showToast(existing ? 'Event updated' : 'Event added');
    });
};

window.deleteEventFromForm = function(id) {
    if (!confirm('Delete this event?')) return;
    calEvents = calEvents.filter(e => e.id !== id);
    window.appEvents = calEvents;
    deleteEvent(id).then(() => {
        removeModal('eventFormModal');
        _editingEventId = null;
        rerenderCurrentSchoolView();
        showToast('Event deleted');
    });
};

/* ============================================================
   EVENT DETAIL MODAL
   ============================================================ */
window.openEventDetailById = function(id) {
    const ev = calEvents.find(e => e.id === id);
    if (!ev) return;
    removeModal('eventDetailModal');

    const d = getEventDateObj(ev);
    const dateLong = d.toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
    const startStr = getEventStartTimeStr(ev);
    const endStr = getEventEndTimeStr(ev);
    const timeDisplay = startStr
        ? `${formatHHMM(startStr)}${endStr ? ' - ' + formatHHMM(endStr) : ''}`
        : '';
    const color = getEventColor(ev);
    const typeLabel = ev.type || (isAssessmentEvent(ev) ? 'Assessment' : 'Other');
    const reminders = Array.isArray(ev.reminders) ? ev.reminders : [];

    const html = `
        <div id="eventDetailModal" class="cal-modal-overlay" onclick="if(event.target===this)window.closeCalModal('eventDetailModal')">
            <div class="cal-modal-card">
                <div class="cal-modal-blue-header">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <button onclick="window.closeCalModal('eventDetailModal')">â†</button>
                        <h3>Event</h3>
                    </div>
                    <div style="display:flex;gap:10px;">
                        <button onclick="window.deleteEventFromDetail('${ev.id}')">DELETE</button>
                        <button onclick="window.editEventFromDetail('${ev.id}')">EDIT</button>
                    </div>
                </div>
                <div class="cal-modal-body">
                    <label style="display:flex;align-items:center;gap:9px;font-weight:700;margin-bottom:14px;cursor:pointer;">
                        <input type="checkbox" ${ev.completed ? 'checked' : ''} onchange="window.toggleEventCompleted('${ev.id}', this.checked)" style="width:18px;height:18px;accent-color:#2b8fd9;">
                        Completed
                    </label>

                    <div style="text-align:center;font-weight:700;margin:10px 0 16px;color:var(--cal-text);display:flex;align-items:center;justify-content:center;gap:8px;">
                        <span style="width:11px;height:11px;border-radius:50%;background:${color};display:inline-block;"></span>
                        ${escapeHtml(typeLabel)}
                    </div>

                    <div class="detail-row">
                        <div class="detail-label">What?</div>
                        <div class="detail-value big">${escapeHtml(ev.title || 'Event')}</div>
                    </div>
                    <div class="detail-row">
                        <div class="detail-label">Subject</div>
                        <div class="detail-value">${escapeHtml(ev.subject || ev.module || 'â€”')}</div>
                    </div>
                    <div class="detail-row">
                        <div class="detail-label">Description</div>
                        <div class="detail-value" style="font-weight:400;">${escapeHtml(ev.description || 'â€”')}</div>
                    </div>
                    <div class="cal-form-row" style="margin-top:14px;">
                        <div>
                            <div class="detail-label">Date</div>
                            <div class="detail-value">${dateLong}</div>
                        </div>
                        <div>
                            <div class="detail-label">Time</div>
                            <div class="detail-value">${timeDisplay || 'â€”'}</div>
                        </div>
                    </div>
                    <div class="detail-row">
                        <div class="detail-label">Reminders</div>
                        <div class="detail-value" style="font-weight:500;">${reminders.length ? reminders.map(escapeHtml).join(', ') : 'None'}</div>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);
};

window.toggleEventCompleted = function(id, checked) {
    const ev = calEvents.find(e => e.id === id);
    if (!ev) return;
    ev.completed = !!checked;
    calEvents = calEvents.map(e => e.id === id ? ev : e);
    window.appEvents = calEvents;
    saveEvent(ev).then(() => rerenderCurrentSchoolView());
};

window.editEventFromDetail = function(id) {
    const ev = calEvents.find(e => e.id === id);
    if (!ev) return;
    removeModal('eventDetailModal');
    window.openEventFormModal(ev.date || getEventDateStr(ev), id);
};

window.deleteEventFromDetail = function(id) {
    if (!confirm('Delete this event?')) return;
    calEvents = calEvents.filter(e => e.id !== id);
    window.appEvents = calEvents;
    deleteEvent(id).then(() => {
        removeModal('eventDetailModal');
        rerenderCurrentSchoolView();
        showToast('Event deleted');
    });
};

/* ============================================================
   3. ALL EVENTS VIEW
   ============================================================ */
function renderAllEventsInternal() {
    const container = document.getElementById('view-school-calendar');
    if (!container) return;

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);
    const dayAfterStart = new Date(tomorrowStart);
    dayAfterStart.setDate(dayAfterStart.getDate() + 1);

    let filtered = [...calEvents];
    if (calSearchQuery.trim()) {
        const q = calSearchQuery.trim().toLowerCase();
        filtered = filtered.filter(e =>
            (e.title || '').toLowerCase().includes(q) ||
            (e.subject || '').toLowerCase().includes(q) ||
            (e.module || '').toLowerCase().includes(q) ||
            (e.type || '').toLowerCase().includes(q)
        );
    }

    const late = [], today = [], tomorrow = [], upcoming = [], completed = [];

    filtered.forEach(e => {
        const d = getEventDateObj(e);
        if (e.completed) { completed.push(e); return; }
        if (d >= todayStart && d < tomorrowStart) today.push(e);
        else if (d >= tomorrowStart && d < dayAfterStart) tomorrow.push(e);
        else if (d >= dayAfterStart) upcoming.push(e);
        else late.push(e);
    });

    const sortFn = (a, b) => getEventDateObj(a) - getEventDateObj(b);
    late.sort((a,b) => getEventDateObj(b) - getEventDateObj(a));
    today.sort(sortFn);
    tomorrow.sort(sortFn);
    upcoming.sort(sortFn);
    completed.sort((a,b) => getEventDateObj(b) - getEventDateObj(a));

    function rowHTML(e, isLate, isCompleted) {
        const d = getEventDateObj(e);
        const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
        const dateStr = d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
        const tStr = getEventStartTimeStr(e);
        const col = getEventColor(e);
        const circleBg = isLate ? '#ef4444' : (isCompleted ? '#9ca3af' : col);
        const circleContent = isLate ? '!' : 'â–¡';
        return `
            <div class="event-list-row" onclick="window.openEventDetailById('${e.id}')">
                <div class="event-row-circle" style="background:${circleBg};">${circleContent}</div>
                <div class="event-row-date">
                    <span>${dayName}</span>
                    <strong>${dateStr}</strong>
                    <span>${tStr ? formatTimeHHMM(tStr) : ''}</span>
                </div>
                <div class="event-row-title ${isCompleted ? 'completed-text' : ''}">${escapeHtml(e.title || 'Event')}</div>
                <input type="checkbox" class="event-row-check" ${e.completed ? 'checked' : ''} onclick="event.stopPropagation();window.toggleEventCompleted('${e.id}', this.checked)">
            </div>
        `;
    }

    let listHTML = '';

    if (late.length) {
        listHTML += `<div class="cal-section-label">Late events <span class="cal-section-dot"></span></div>`;
        late.forEach(e => { listHTML += rowHTML(e, true, false); });
    }

    listHTML += `<div class="cal-section-label">Today</div>`;
    if (today.length === 0) {
        listHTML += `<div style="text-align:center;padding:14px;color:var(--cal-muted);font-size:0.84rem;">No pending event for today</div>`;
    } else {
        today.forEach(e => { listHTML += rowHTML(e, false, false); });
    }

    if (tomorrow.length) {
        listHTML += `<div class="cal-section-label">Tomorrow</div>`;
        tomorrow.forEach(e => { listHTML += rowHTML(e, false, false); });
    }

    if (upcoming.length) {
        listHTML += `<div class="cal-section-label">Upcoming events</div>`;
        upcoming.forEach(e => { listHTML += rowHTML(e, false, false); });
    }

    if (completed.length) {
        listHTML += `<div class="cal-section-label">Completed</div>`;
        completed.forEach(e => { listHTML += rowHTML(e, false, true); });
    }

    if (filtered.length === 0) {
        listHTML = getBinderIconHTML('No pending event');
    }

    container.innerHTML = `
        <div class="cal-shell">
            <div class="cal-list-page">
                <div class="cal-subheader">
                    <div class="cal-subheader-left">
                        <button class="cal-subheader-btn" onclick="window.calGoBack()">â†</button>
                        <div>
                            <h2>Events</h2>
                            <p>All events</p>
                        </div>
                    </div>
                    <button class="cal-subheader-btn" onclick="window.toggleEventsSearch()" title="Search">Search</button>
                </div>

                <div id="eventsSearchBar" style="display:${calSearchOpen ? 'block' : 'none'};padding:8px 12px;border-bottom:1px solid var(--cal-border);">
                    <input id="eventsSearchInput" class="cal-form-input" type="text" placeholder="Search events..." value="${escapeAttr(calSearchQuery)}" oninput="window.onEventsSearchInput(this.value)">
                </div>

                <div class="cal-list-body">${listHTML}</div>
            </div>
            ${getDrawerHTML()}
            <button class="fab-btn" title="Add Event" onclick="window.openQuickAddPicker()">+</button>
        </div>
    `;
}

window.toggleEventsSearch = function() {
    calSearchOpen = !calSearchOpen;
    renderAllEventsInternal();
    if (calSearchOpen) {
        setTimeout(() => document.getElementById('eventsSearchInput')?.focus(), 30);
    }
};

window.onEventsSearchInput = function(val) {
    calSearchQuery = val || '';
    renderAllEventsInternal();
    setTimeout(() => {
        const inp = document.getElementById('eventsSearchInput');
        if (inp) {
            inp.focus();
            inp.selectionStart = inp.selectionEnd = inp.value.length;
        }
    }, 0);
};

/* ============================================================
   4. SUBJECTS VIEW
   ============================================================ */
function renderSubjectsInternal() {
    const container = document.getElementById('view-school-calendar');
    if (!container) return;

    let rows = '';
    if (calSubjects.length === 0) {
        rows = getBinderIconHTML('No subjects yet. Tap + to add.');
    } else {
        calSubjects.forEach(s => {
            const code = s.code || s.name || s.title || 'Subject';
            const col = s.color || '#ff8c00';
            rows += `
                <div class="subject-row" onclick="window.openSubjectModal('${s.id}')">
                    <span>${escapeHtml(code)}</span>
                    <span class="subject-color-bar" style="background:${col};"></span>
                </div>
            `;
        });
    }

    container.innerHTML = `
        <div class="cal-shell">
            <div class="cal-list-page">
                <div class="cal-subheader">
                    <div class="cal-subheader-left">
                        <button class="cal-subheader-btn" onclick="window.calGoBack()">â†</button>
                        <div>
                            <h2>Subjects</h2>
                            <p>${calSubjects.length} subject${calSubjects.length === 1 ? '' : 's'}</p>
                        </div>
                    </div>
                </div>
                <div class="cal-list-body" style="padding-left:0;padding-right:0;">${rows}</div>
            </div>
            ${getDrawerHTML()}
            <button class="fab-btn" title="Add Subject" onclick="window.openSubjectModal()">+</button>
        </div>
    `;
}

window.openSubjectModal = function(subjectId) {
    removeModal('subjectModal');
    _editingSubjectId = subjectId || null;
    const existing = subjectId ? calSubjects.find(s => s.id === subjectId) : null;
    const codeVal = existing ? (existing.code || existing.name || existing.title || '') : '';
    const fullVal = existing ? (existing.fullName || '') : '';
    const colorVal = existing ? (existing.color || '#ff8c00') : '#22c55e';

    const html = `
        <div id="subjectModal" class="cal-modal-overlay" onclick="if(event.target===this)window.closeCalModal('subjectModal')">
            <div class="cal-modal-card">
                <div class="cal-modal-blue-header">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <button onclick="window.closeCalModal('subjectModal')">â†</button>
                        <h3>${existing ? 'Edit Subject' : 'New Subject'}</h3>
                    </div>
                    <button onclick="window.saveSubjectForm()">SAVE</button>
                </div>
                <div class="cal-modal-body">
                    <div class="cal-form-block">
                        <label class="cal-form-label">Subject code / name</label>
                        <input id="subFormCode" class="cal-form-input" type="text" value="${escapeAttr(codeVal)}" placeholder="e.g. MTHS 211">
                    </div>
                    <div class="cal-form-block">
                        <label class="cal-form-label">Full name (optional)</label>
                        <input id="subFormFull" class="cal-form-input" type="text" value="${escapeAttr(fullVal)}" placeholder="e.g. Calculus">
                    </div>
                    <div class="cal-form-block">
                        <label class="cal-form-label">Color</label>
                        <div style="display:flex;align-items:center;gap:10px;">
                            <input id="subFormColor" type="color" value="${escapeAttr(colorVal)}" style="width:44px;height:36px;border-radius:8px;border:1px solid var(--cal-border);background:var(--cal-input-bg);padding:3px;cursor:pointer;flex-shrink:0;">
                            <div class="color-swatches">
                                ${COLOR_PRESETS.map(c => `<span class="color-swatch" style="background:${c}" onclick="document.getElementById('subFormColor').value='${c}'"></span>`).join('')}
                            </div>
                        </div>
                    </div>
                    ${existing ? `<button onclick="window.deleteSubjectFromForm('${existing.id}')" style="width:100%;margin-top:8px;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.5);color:#ef4444;padding:10px;border-radius:8px;font-weight:700;cursor:pointer;">Delete subject</button>` : ''}
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);
};

window.saveSubjectForm = function() {
    const code = (document.getElementById('subFormCode')?.value || '').trim();
    const fullName = (document.getElementById('subFormFull')?.value || '').trim();
    const color = document.getElementById('subFormColor')?.value || '#22c55e';
    if (!code) { alert('Please enter the subject code or name.'); return; }

    const existing = _editingSubjectId ? calSubjects.find(s => s.id === _editingSubjectId) : null;
    const id = existing ? existing.id : ('sub_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));

    const subject = {
        ...(existing || {}),
        id,
        code,
        name: code,
        fullName: fullName || code,
        color,
        updatedAt: Date.now()
    };

    if (existing) calSubjects = calSubjects.map(s => s.id === id ? subject : s);
    else calSubjects = [...calSubjects, subject];

    saveSubject(subject).then(() => {
        removeModal('subjectModal');
        _editingSubjectId = null;
        renderSubjectsInternal();
        showToast(existing ? 'Subject updated' : 'Subject added');
    });
};

window.deleteSubjectFromForm = function(id) {
    if (!confirm('Delete this subject?')) return;
    calSubjects = calSubjects.filter(s => s.id !== id);
    deleteSubject(id).then(() => {
        removeModal('subjectModal');
        _editingSubjectId = null;
        renderSubjectsInternal();
        showToast('Subject deleted');
    });
};

/* ============================================================
   5. TIMETABLE VIEW
   ============================================================ */
function renderTimetableInternal() {
    const container = document.getElementById('view-school-calendar');
    if (!container) return;

    const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    let headersHTML = `<div class="tt-header-spacer"></div>`;
    for (let d = 0; d < 7; d++) {
        headersHTML += `<div class="tt-header-day">${daysOfWeek[d]}</div>`;
    }

    let timeAxisHTML = '';
    for (let i = 0; i < 24; i++) {
        timeAxisHTML += `<div class="time-label">${pad2(i)}:00</div>`;
    }

    let colsHTML = '';
    for (let d = 0; d < 7; d++) {
        let inner = '';
        for (let i = 0; i < 24; i++) {
            inner += `<div class="hour-line" style="top:${i * 60}px;"></div>`;
        }
        const classesForDay = calTimetable.filter(c => Number(c.dayIndex) === d);
        classesForDay.forEach(c => {
            const startMin = timeToMinutes(c.startTime || '08:00');
            let endMin = timeToMinutes(c.endTime || '09:00');
            if (endMin <= startMin) endMin = startMin + 60;
            const topPx = startMin;
            const durationPx = Math.max(30, endMin - startMin);
            const col = c.color || '#22c55e';
            inner += `
                <div class="week-event-block" style="top:${topPx}px;height:${durationPx}px;--event-color:${col};" onclick="window.openTimetableModal('${c.id}')">
                    <div>${escapeHtml(c.title || c.subject || 'Class')}</div>
                </div>
            `;
        });
        colsHTML += `<div class="tt-day-col">${inner}</div>`;
    }

    container.innerHTML = `
        <div class="cal-shell">
            <div class="cal-list-page">
                <div class="cal-subheader">
                    <div class="cal-subheader-left">
                        <button class="cal-subheader-btn" onclick="window.calGoBack()">â†</button>
                        <div>
                            <h2>Timetable</h2>
                            <p>Weekly recurring classes</p>
                        </div>
                    </div>
                 <button class="cal-subheader-btn" title="Settings" onclick="showToast('Timetable reminders are saved per class')">Settings</button> 
                </div>

                <div class="tt-page-grid-wrap" id="ttScrollArea">
                    <div class="tt-header-row">${headersHTML}</div>
                    <div class="tt-page-grid">
                        <div class="tt-time-axis">${timeAxisHTML}</div>
                        <div class="tt-day-cols">${colsHTML}</div>
                    </div>
                </div>
            </div>
            ${getDrawerHTML()}
            <button class="fab-btn" title="Add Class" onclick="window.openTimetableModal()">+</button>
        </div>
    `;

    setTimeout(() => {
        const area = document.getElementById('ttScrollArea');
        if (area) area.scrollTop = 7 * 60;
    }, 40);
}

window.openTimetableModal = function(classId) {
    removeModal('timetableModal');
    _editingTimetableId = classId || null;
    const existing = classId ? calTimetable.find(c => c.id === classId) : null;

    const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dayVal = existing && existing.dayIndex !== undefined ? Number(existing.dayIndex) : 0;
    const titleVal = existing ? (existing.title || existing.lectureName || '') : '';
    const subjectVal = existing ? (existing.subject || '') : '';
    const startVal = existing ? (existing.startTime || '07:00') : '07:00';
    const endVal = existing ? (existing.endTime || '09:00') : '09:00';
    const colorVal = existing ? (existing.color || '#22c55e') : '#22c55e';

    _timetableReminders = existing && Array.isArray(existing.reminders) ? [...existing.reminders] : [];

    const subjectOptions = [`<option value="">Select subject (optional)</option>`]
        .concat(calSubjects.map(s => {
            const name = s.code || s.name || s.title || '';
            const full = s.fullName || s.name || '';
            return `<option value="${escapeAttr(name)}" ${subjectVal === name || subjectVal === full ? 'selected' : ''}>${escapeHtml(name)}${full && full !== name ? ' - ' + escapeHtml(full) : ''}</option>`;
        }))
        .join('');

    const html = `
        <div id="timetableModal" class="cal-modal-overlay" onclick="if(event.target===this)window.closeCalModal('timetableModal')">
            <div class="cal-modal-card">
                <div class="cal-modal-blue-header">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <button onclick="window.closeCalModal('timetableModal')">â†</button>
                        <h3>${existing ? 'Edit Class' : 'Add Timetable Class'}</h3>
                    </div>
                    <button onclick="window.saveTimetableForm()">SAVE</button>
                </div>
                <div class="cal-modal-body">
                    <div class="cal-form-block">
                        <label class="cal-form-label">Day of week</label>
                        <select id="ttFormDay" class="cal-form-select">
                            ${daysOfWeek.map((d, idx) => `<option value="${idx}" ${dayVal === idx ? 'selected' : ''}>${d}</option>`).join('')}
                        </select>
                    </div>

                    <div class="cal-form-block">
                        <label class="cal-form-label">Subject</label>
                        <select id="ttFormSubject" class="cal-form-select">${subjectOptions}</select>
                    </div>

                    <div class="cal-form-block">
                        <label class="cal-form-label">Lecture name</label>
                        <input id="ttFormTitle" class="cal-form-input" type="text" value="${escapeAttr(titleVal)}" placeholder="e.g. APPM 212 Lecture">
                    </div>

                    <div class="cal-form-row">
                        <div>
                            <label class="cal-form-label">Start time</label>
                            <input id="ttFormStart" class="cal-form-input" type="time" value="${escapeAttr(startVal)}">
                        </div>
                        <div>
                            <label class="cal-form-label">End time</label>
                            <input id="ttFormEnd" class="cal-form-input" type="time" value="${escapeAttr(endVal)}">
                        </div>
                    </div>

                    <div class="cal-form-block">
                        <label class="cal-form-label">Color</label>
                        <div style="display:flex;align-items:center;gap:10px;">
                            <input id="ttFormColor" type="color" value="${escapeAttr(colorVal)}" style="width:44px;height:36px;border-radius:8px;border:1px solid var(--cal-border);background:var(--cal-input-bg);padding:3px;cursor:pointer;flex-shrink:0;">
                            <div class="color-swatches">
                                ${COLOR_PRESETS.map(c => `<span class="color-swatch" style="background:${c}" onclick="document.getElementById('ttFormColor').value='${c}'"></span>`).join('')}
                            </div>
                        </div>
                    </div>

                    <div class="cal-form-block">
                        <label class="cal-form-label">Class reminders</label>
                        <div class="reminder-chips">
                            ${TT_REMINDER_OPTIONS.map(r => `<span class="reminder-chip ${_timetableReminders.includes(r) ? 'active' : ''}" onclick="window.toggleTimetableReminder('${escapeAttr(r)}', this)">${r}</span>`).join('')}
                        </div>
                    </div>

                    ${existing ? `<button onclick="window.deleteTimetableFromForm('${existing.id}')" style="width:100%;margin-top:8px;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.5);color:#ef4444;padding:10px;border-radius:8px;font-weight:700;cursor:pointer;">Delete class</button>` : ''}
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);
};

window.toggleTimetableReminder = function(rem, el) {
    const idx = _timetableReminders.indexOf(rem);
    if (idx >= 0) _timetableReminders.splice(idx, 1);
    else _timetableReminders.push(rem);
    if (el) el.classList.toggle('active', _timetableReminders.includes(rem));
};

window.saveTimetableForm = function() {
    const dayIndex = parseInt(document.getElementById('ttFormDay')?.value || '0', 10);
    const subject = document.getElementById('ttFormSubject')?.value || '';
    const title = (document.getElementById('ttFormTitle')?.value || '').trim() || subject;
    const startTime = document.getElementById('ttFormStart')?.value || '07:00';
    const endTime = document.getElementById('ttFormEnd')?.value || '09:00';
    const color = document.getElementById('ttFormColor')?.value || '#22c55e';

    if (!title && !subject) { alert('Please enter a lecture name or choose a subject.'); return; }

    const existing = _editingTimetableId ? calTimetable.find(c => c.id === _editingTimetableId) : null;
    const id = existing ? existing.id : ('tt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));

    const cls = {
        ...(existing || {}),
        id,
        dayIndex,
        subject,
        title: title || subject,
        lectureName: title || subject,
        startTime,
        endTime,
        color,
        reminders: [..._timetableReminders],
        updatedAt: Date.now()
    };

    if (existing) calTimetable = calTimetable.map(c => c.id === id ? cls : c);
    else calTimetable = [...calTimetable, cls];

    saveTimetableClass(cls).then(() => {
        removeModal('timetableModal');
        _editingTimetableId = null;
        renderTimetableInternal();
        showToast(existing ? 'Class updated' : 'Class added');
    });
};

window.deleteTimetableFromForm = function(id) {
    if (!confirm('Delete this class from timetable?')) return;
    calTimetable = calTimetable.filter(c => c.id !== id);
    deleteTimetableClass(id).then(() => {
        removeModal('timetableModal');
        _editingTimetableId = null;
        renderTimetableInternal();
        showToast('Class deleted');
    });
};

/* ============================================================
   MODAL UTILITIES
   ============================================================ */
function removeModal(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}
window.closeCalModal = function(id) {
    removeModal(id);
};

/* ============================================================
   REMINDERS
   ============================================================ */
function scheduleReminderCheck() {
    if (_pendingTimer) clearInterval(_pendingTimer);
    _pendingTimer = setInterval(checkDueReminders, 30000);
    checkDueReminders();
}

function checkDueReminders() {
    const now = Date.now();
    const fired = JSON.parse(sessionStorage.getItem('chrono_fired_reminders') || '{}');

    calEvents.forEach(e => {
        if (e.completed) return;
        const reminders = Array.isArray(e.reminders) ? e.reminders : [];
        if (!reminders.length) return;
        const evDate = getEventDateObj(e).getTime();
        if (!evDate) return;

        reminders.forEach(rem => {
            const mins = reminderToMinutes(rem);
            if (mins === null) return;
            const fireAt = evDate - mins * 60000;
            const key = `${e.id}_${rem}_${e.date || getEventDateStr(e)}`;
            if (!fired[key] && now >= fireAt && now <= fireAt + 65000) {
                fired[key] = true;
                const msg = mins === 0 ? `Now: ${e.title || 'Event'}` : `${rem}: ${e.title || 'Event'}`;
                notifyUser(msg);
            }
        });
    });

    calTimetable.forEach(c => {
        const reminders = Array.isArray(c.reminders) ? c.reminders : [];
        if (!reminders.length) return;
        const today = new Date();
        const dayIdx = today.getDay() === 0 ? 6 : today.getDay() - 1;
        if (Number(c.dayIndex) !== dayIdx) return;
        const startMin = timeToMinutes(c.startTime || '08:00');
        const startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), Math.floor(startMin / 60), startMin % 60);
        const fireBase = startDate.getTime();
        reminders.forEach(rem => {
            if (rem === 'Alert if late') return;
            const mins = reminderToMinutes(rem);
            if (mins === null) return;
            const fireAt = fireBase - mins * 60000;
            const key = `tt_${c.id}_${rem}_${toLocalDateStr(today)}`;
            if (!fired[key] && now >= fireAt && now <= fireAt + 65000) {
                fired[key] = true;
                notifyUser(`${rem}: ${c.title || c.subject || 'Class'}`);
            }
        });
    });

    sessionStorage.setItem('chrono_fired_reminders', JSON.stringify(fired));
}

function reminderToMinutes(rem) {
    if (!rem) return null;
    if (rem === 'On time') return 0;
    if (rem.startsWith('10 ')) return 10;
    if (rem.startsWith('15 ')) return 15;
    if (rem.startsWith('30 ')) return 30;
    if (rem.startsWith('1 hour')) return 60;
    if (rem.startsWith('2 hours')) return 120;
    return null;
}

function notifyUser(msg) {
    showToast(msg);
    try {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Golden Plan', { body: msg });
        }
    } catch (e) {}
}

window.requestNotificationPermission = function() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
};

/* ============================================================
   RENDER CURRENT
   ============================================================ */
function rerenderCurrentSchoolView() {
    if (selectedSchoolView === 'week') renderWeekViewInternal();
    else if (selectedSchoolView === 'events') renderAllEventsInternal();
    else if (selectedSchoolView === 'subjects') renderSubjectsInternal();
    else if (selectedSchoolView === 'timetable') renderTimetableInternal();
    else renderMonthViewInternal();
}

/* ============================================================
   ESCAPE
   ============================================================ */
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
function escapeAttr(str) {
    return escapeHtml(str);
}

/* ============================================================
   EXPORTS
   ============================================================ */
window.renderSchoolCalendar = renderSchoolCalendar;
window.renderWeekView = renderWeekView;
window.renderCalendar = renderCalendar;

window.openAddEventModal = window.openQuickAddPicker;
window.editWeekEvent = function(title) {
    const ev = calEvents.find(e => e.title === title);
    if (ev) window.openEventDetailById(ev.id);
};

// Add Heroicons to existing calendar buttons
(function addCalendarIcons() {
  const icons = {
    "Week": '<path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />',
    "Calendar": '<path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />',
    "All Events": '<path stroke-linecap="round" stroke-linejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />',
    "Modules": '<path stroke-linecap="round" stroke-linejoin="round" d="M6 6.878V6a2.25 2.25 0 0 1 2.25-2.25h7.5A2.25 2.25 0 0 1 18 6v.878m-12 0c.235-.083.487-.128.75-.128h10.5c.263 0 .515.045.75.128m-12 0A2.25 2.25 0 0 0 4.5 9v.878m13.5-3A2.25 2.25 0 0 1 19.5 9v.878m0 0a2.246 2.246 0 0 0-.75-.128H5.25c-.263 0-.515.045-.75.128m15 0A2.25 2.25 0 0 1 21 12v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6c0-.98.626-1.813 1.5-2.122" />',
    "Timetable": '<path stroke-linecap="round" stroke-linejoin="round" d="M3.75 5.25h16.5m-16.5 4.5h16.5m-16.5 4.5h16.5m-16.5 4.5h16.5M3.75 3.75v16.5m4.5-16.5v16.5m4.5-16.5v16.5m4.5-16.5v16.5" />'
  };

  const apply = () => {
    document.querySelectorAll('button').forEach(btn => {
      const text = btn.textContent.trim();
      if (!icons[text] || btn.dataset.iconAdded) return;
      btn.dataset.iconAdded = "1";
      btn.style.display = "inline-flex";
      btn.style.alignItems = "center";
      btn.style.gap = "6px";
      btn.insertAdjacentHTML(
        "afterbegin",
        `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" style="width:15px;height:15px;flex-shrink:0">${icons[text]}</svg>`
      );
    });
  };

  apply();
  setTimeout(apply, 500); // catches buttons rendered after load
})();

/* ============================================================
   ALL SUBVIEWS FIX — Heroicons, no gap, no mojibake, Modules rename
   ============================================================ */
(function fixAllCalendarSubviews() {
  const svg = (d) => `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;flex-shrink:0">${d}</svg>`;
  const I = {
    week: svg('<path d="M9 4.5v15m6-15v15M3.75 5.25h16.5v13.5H3.75z"/>'),
    cal: svg('<path d="M6.75 3v2.25M17.25 3v2.25M3 7.5h18M3.75 6h16.5v14.25H3.75z"/>'),
    events: svg('<path d="M8.25 6.75h7.5M8.25 12h7.5m-7.5 5.25h7.5M3.75 4.5h16.5v15H3.75z"/>'),
    modules: svg('<path d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"/>'),
    timetable: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    left: svg('<path d="M15.75 19.5L8.25 12l7.5-7.5"/>'),
    right: svg('<path d="M8.25 4.5l7.5 7.5-7.5 7.5"/>'),
    back: svg('<path d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"/>'),
    search: svg('<path d="M21 21l-5.2-5.2m0 0A7.5 7.5 0 105.2 5.2a7.5 7.5 0 0010.6 10.6z"/>'),
    settings: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>')
  };

  function fix() {
    const root = document.getElementById('view-school-calendar');
    if (!root) return;

    // 1) Kill gaps on all subviews (Week / All Events / Modules / Timetable)
    root.style.setProperty('display', 'block', 'important');
    root.style.setProperty('min-height', '0', 'important');
    root.style.setProperty('height', 'auto', 'important');
    root.style.setProperty('margin', '0', 'important');
    root.style.setProperty('padding', '0', 'important');
    root.style.setProperty('align-items', 'flex-start', 'important');
    root.style.setProperty('justify-content', 'flex-start', 'important');

    root.querySelectorAll('.cal-shell, .cal-list-page').forEach(el => {
      el.style.setProperty('display', 'block', 'important');
      el.style.setProperty('min-height', '0', 'important');
      el.style.setProperty('height', 'auto', 'important');
      el.style.setProperty('margin', '0', 'important');
      el.style.setProperty('padding', '0', 'important');
      el.style.setProperty('align-items', 'flex-start', 'important');
      el.style.setProperty('justify-content', 'flex-start', 'important');
      el.style.setProperty('width', '100%', 'important');
      el.style.setProperty('max-width', '100%', 'important');
    });

    root.querySelectorAll('.cal-top-nav, .cal-main-topbar').forEach(el => {
      el.style.setProperty('margin', '0', 'important');
      el.style.setProperty('padding', '0 0 8px 0', 'important');
      el.style.setProperty('display', 'flex', 'important');
      el.style.setProperty('flex-wrap', 'wrap', 'important');
      el.style.setProperty('align-items', 'center', 'important');
      el.style.setProperty('justify-content', 'space-between', 'important');
    });

    root.querySelectorAll('.calendar-layout, .week-split-layout').forEach(el => {
      el.style.setProperty('display', 'flex', 'important');
      el.style.setProperty('flex-direction', window.innerWidth <= 900 ? 'column' : 'row', 'important');
      el.style.setProperty('gap', '16px', 'important');
      el.style.setProperty('width', '100%', 'important');
      el.style.setProperty('max-width', '100%', 'important');
      el.style.setProperty('margin', '0', 'important');
      el.style.setProperty('padding', '0', 'important');
      el.style.setProperty('align-items', window.innerWidth <= 900 ? 'stretch' : 'flex-start', 'important');
      el.style.setProperty('justify-content', 'flex-start', 'important');
      if (el.classList.contains('week-split-layout')) {
        el.style.setProperty('height', window.innerWidth <= 900 ? 'auto' : 'calc(100vh - 170px)', 'important');
      }
    });

    // 2) Text cleanup: mojibake + Subjects -> Modules
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p || p.closest('svg') || p.tagName === 'SCRIPT' || p.tagName === 'STYLE') return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n;
    while ((n = walker.nextNode())) {
      let v = n.nodeValue;
      if (!v) continue;
      const old = v;
      v = v.replace(/â€"/g, '-').replace(/â€“/g, '-').replace(/â€”/g, '-')
           .replace(/â€¹/g, '').replace(/â€º/g, '')
           .replace(/â†/g, '')
           .replace(/ðŸ"/g, '')
           .replace(/âš™ï¸ /g, '').replace(/âš™ï¸/g, '')
           .replace(/&lsaquo;|&rsaquo;|&larr;/g, '');
      v = v.replace(/Subjects/g, 'Modules').replace(/subjects/g, 'modules')
           .replace(/New Subject/g, 'New Module').replace(/Edit Subject/g, 'Edit Module')
           .replace(/Delete subject/g, 'Delete module').replace(/Subject code/g, 'Module code')
           .replace(/\bsubject\b/g, 'module').replace(/\bSubject\b/g, 'Module');
      if (v !== old) n.nodeValue = v;
    }

    // 3) Top tabs Heroicons
    const tabMap = { 'Week': I.week, 'Calendar': I.cal, 'All Events': I.events, 'Modules': I.modules, 'Timetable': I.timetable };
    root.querySelectorAll('.toggle-btn, .cal-subnav-btn').forEach(btn => {
      if (btn.querySelector('svg')) return;
      const label = (btn.textContent || '').replace(/[^\w\s]/g, '').trim();
      const key = Object.keys(tabMap).find(k => label.toLowerCase() === k.toLowerCase());
      if (!key) return;
      btn.innerHTML = tabMap[key] + '<span>' + key + '</span>';
      btn.style.setProperty('display', 'inline-flex', 'important');
      btn.style.setProperty('align-items', 'center', 'important');
      btn.style.setProperty('gap', '6px', 'important');
    });

    // 4) Arrows + subheader buttons Heroicons
    root.querySelectorAll('.nav-arrow, .cal-nav-btn').forEach(btn => {
      if (btn.querySelector('svg')) return;
      const oc = (btn.getAttribute('onclick') || '').toLowerCase();
      btn.innerHTML = oc.includes('-1') ? I.left : I.right;
    });
    root.querySelectorAll('.cal-subheader-btn').forEach(btn => {
      if (btn.querySelector('svg')) return;
      const oc = (btn.getAttribute('onclick') || '').toLowerCase();
      const title = (btn.getAttribute('title') || '').toLowerCase();
      const txt = (btn.textContent || '').toLowerCase();
      if (oc.includes('goback') || title.includes('back') || txt.includes('â†')) btn.innerHTML = I.back;
      else if (oc.includes('search') || title.includes('search') || txt.includes('ðÿ')) btn.innerHTML = I.search;
      else if (title.includes('setting') || oc.includes('reminder') || oc.includes('timetable') || txt.includes('âš')) btn.innerHTML = I.settings;
      btn.style.setProperty('display', 'inline-flex', 'important');
      btn.style.setProperty('align-items', 'center', 'important');
      btn.style.setProperty('justify-content', 'center', 'important');
    });
  }

  let queued = false;
  function run() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; fix(); });
  }

  run();
  setTimeout(run, 200);
  setTimeout(run, 800);
  const root = document.getElementById('view-school-calendar');
  if (root) new MutationObserver(run).observe(root, { childList: true, subtree: true });
  window.addEventListener('resize', run);
})();

/* ============================================================
   PATCH #6 — force week arrows L/R + center the date range
   ============================================================ */
(function fixWeekArrowsAndCenter() {
  const css = document.createElement('style');
  css.id = 'fix-week-arrows-center-css';
  css.textContent = `
    #view-school-calendar .week-header {
      display: flex !important;
      justify-content: center !important;
      align-items: center !important;
      width: 100% !important;
      padding: 10px 14px !important;
      box-sizing: border-box !important;
    }
    #view-school-calendar .week-header-left {
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 16px !important;
      margin: 0 auto !important;
      padding: 0 !important;
    }
    #view-school-calendar .week-date-range {
      text-align: center !important;
      min-width: 130px !important;
      flex-shrink: 0 !important;
      display: inline-block !important;
      margin: 0 !important;
    }
    #view-school-calendar .nav-arrow {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 32px !important;
      height: 32px !important;
      flex-shrink: 0 !important;
      font-size: 0 !important;
    }
    #view-school-calendar .nav-arrow svg {
      width: 17px !important;
      height: 17px !important;
      stroke: currentColor !important;
      fill: none !important;
      display: block !important;
    }
  `;
  if (!document.getElementById('fix-week-arrows-center-css')) {
    document.head.appendChild(css);
  }

  const L = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:17px;height:17px;display:block;"><path d="M15.75 19.5L8.25 12l7.5-7.5"/></svg>';
  const R = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:17px;height:17px;display:block;"><path d="M8.25 4.5l7.5 7.5-7.5 7.5"/></svg>';

  function fixArrows() {
    const prev = document.getElementById('btn-prev-week');
    const next = document.getElementById('btn-next-week');
    if (prev && !prev.querySelector('path[d="M15.75 19.5L8.25 12l7.5-7.5"]')) prev.innerHTML = L;
    if (next && !next.querySelector('path[d="M8.25 4.5l7.5 7.5-7.5 7.5"]')) next.innerHTML = R;
  }

  function run() { fixArrows(); }

  run();
  setTimeout(run, 200);
  setTimeout(run, 500);
  setTimeout(run, 1000);

  const root = document.getElementById('view-school-calendar');
  if (root) new MutationObserver(run).observe(root, { childList: true, subtree: true });
  document.addEventListener('click', (e) => {
    if (e.target.closest('button')) setTimeout(run, 60);
  }, true);
})();
/* ============================================================
   FIX: hide School Calendar whenever it is NOT the active view
   Stops it leaking under Countdowns / General / Study Plan / Goals
   ============================================================ */
(function stopSchoolCalendarLeak() {
  function sync() {
    const root = document.getElementById('view-school-calendar');
    if (!root) return;
    if (root.classList.contains('active')) {
      root.style.setProperty('display', 'block', 'important');
    } else {
      root.style.setProperty('display', 'none', 'important');
    }
  }
  sync();
  const root = document.getElementById('view-school-calendar');
  if (root) {
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
  }
  document.addEventListener('click', () => setTimeout(sync, 30), true);
  setTimeout(sync, 200);
})();

/* ============================================================
   MATCH WEEK TO TIMETABLE — bottom flush, single tab row, pill clear
   ============================================================ */
(function weekLikeTimetable() {
  const css = document.createElement('style');
  css.id = 'week-like-timetable-css';
  css.textContent = `
    @media (max-width: 900px) {
      /* Put Week/Calendar + All Events/Modules/Timetable on ONE row */
      #view-school-calendar .cal-main-topbar {
        display: flex !important;
        flex-wrap: nowrap !important;
        overflow-x: auto !important;
        justify-content: flex-start !important;
        align-items: center !important;
        gap: 6px !important;
        padding: 2px 0 4px 0 !important;
        margin: 0 !important;
        width: 100% !important;
        box-sizing: border-box !important;
      }
      #view-school-calendar .view-toggle {
        flex-shrink: 0 !important;
        padding: 2px !important;
        border-radius: 8px !important;
      }
      #view-school-calendar .toggle-btn {
        padding: 5px 8px !important;
        font-size: 0.68rem !important;
      }

      /* panel flush to bottom of viewport (same as Timetable) */
      #view-school-calendar .week-left-panel {
        height: calc(100dvh - 105px) !important;
        max-height: calc(100dvh - 105px) !important;
      }
      #view-school-calendar .week-grid-scroll-area {
        flex: 1 1 0% !important;
        max-height: none !important;
        padding-bottom: 4px !important;
      }

      /* pending pill floats above the last event row, not on top of it */
      #view-school-calendar .pending-pill-btn {
        bottom: 14px !important;
        background: rgba(0,0,0,0.85) !important;
        border: 1px solid #ff8c00 !important;
        color: #ff8c00 !important;
        box-shadow: 0 4px 10px rgba(0,0,0,0.5) !important;
      }
    }
  `;
  if (!document.getElementById('week-like-timetable-css')) {
    document.head.appendChild(css);
  }

  function clearInline() {
    const scroller = document.querySelector('#view-school-calendar .week-grid-scroll-area');
    if (scroller) scroller.style.setProperty('max-height', 'none', 'important');
    const panel = document.querySelector('#view-school-calendar .week-left-panel');
    if (panel) {
      panel.style.setProperty('height', 'calc(100dvh - 105px)', 'important');
      panel.style.setProperty('max-height', 'calc(100dvh - 105px)', 'important');
    }
  }
  clearInline();
  setTimeout(clearInline, 200);
  setTimeout(clearInline, 700);
  setTimeout(clearInline, 1500);

  const root = document.getElementById('view-school-calendar');
  if (root) new MutationObserver(clearInline).observe(root, { childList: true, subtree: true });
})();