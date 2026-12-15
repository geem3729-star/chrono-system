// Inject Week View CSS directly into the document head
const weekCSS = `
<style>
/* --- TOP TOGGLE (Week / Calendar) --- */
.view-toggle-container { display: flex; justify-content: flex-end; padding: 0 24px 16px 0; margin-top: -10px; }
.view-toggle { display: flex; background: #141414; border: 1px solid #1f1f1f; border-radius: 8px; padding: 4px; gap: 4px; }
.toggle-btn { background: transparent; border: none; color: #888; font-weight: 600; font-size: 0.85rem; cursor: pointer; padding: 6px 16px; border-radius: 6px; transition: 0.2s; }
.toggle-btn:hover { color: #ccc; }
.toggle-btn.active { background: #ff8c00; color: #fff; }

/* --- SPLIT VIEW LAYOUT --- */
.week-split-layout { display: flex !important; gap: 16px; height: calc(100vh - 160px) !important; width: 100%; }
.week-left-panel { flex: 2; display: flex; flex-direction: column; background: #0a0a0a; border: 1px solid #1f1f1f; border-radius: 16px; overflow: hidden; position: relative; }
.week-right-panel { flex: 1; min-width: 340px; display: flex; flex-direction: column; background: #0a0a0a; border: 1px solid #1f1f1f; border-radius: 16px; overflow: hidden; position: relative; }

/* --- LEFT PANEL: CALENDAR GRID --- */
.week-header { display: flex !important; justify-content: center; align-items: center; padding: 16px 24px; border-bottom: 1px solid #1f1f1f; background: #0a0a0a; position: relative; }
.week-header-left { display: flex; align-items: center; gap: 24px; }
.week-date-range { color: #f5f5f5; font-size: 1.1rem; font-weight: 700; min-width: 120px; text-align: center; }
.nav-arrow { background: #1a1a1a; border: 1px solid #262626; color: #f5f5f5; width: 36px; height: 36px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; transition: 0.2s; }
.nav-arrow:hover { background: #262626; }

.week-grid-scroll-area { flex: 1 !important; overflow-y: auto !important; display: flex !important; flex-direction: column !important; }
.week-day-headers { display: flex !important; flex-direction: row !important; background: #0a0a0a; border-bottom: 1px solid #1f1f1f; position: sticky; top: 0; z-index: 10; flex-shrink: 0; }
.corner-spacer { width: 60px !important; min-width: 60px !important; flex-shrink: 0; border-right: 1px solid #1f1f1f; }
.header-col { flex: 1 !important; text-align: center; padding: 12px 0; font-size: 0.75rem; font-weight: 700; color: #888; text-transform: uppercase; border-right: 1px solid #1f1f1f; }
.header-col .date-num { font-size: 1.2rem; font-weight: 800; display: block; color: #f5f5f5; margin-top: 4px; }
.header-col.today { color: #ef4444; }
.header-col.today .date-num { color: #ef4444; }

.week-grid-body { display: flex !important; flex-direction: row !important; flex: 1; position: relative; }
.week-time-axis { width: 60px !important; min-width: 60px !important; flex-shrink: 0; border-right: 1px solid #1f1f1f; background: #0a0a0a; }
.time-label { height: 60px; position: relative; color: #555; font-size: 0.7rem; text-align: right; padding-right: 10px; transform: translateY(-8px); }
.week-columns { flex: 1 !important; display: flex !important; flex-direction: row !important; position: relative; }
.week-day-col { flex: 1 !important; border-right: 1px solid #1f1f1f; position: relative; height: calc(24 * 60px) !important; background: #0f0f0f; }
.week-day-col:nth-child(even) { background: #111; }
.week-day-col.today-col { background: rgba(59, 130, 246, 0.05); }

.hour-line { position: absolute; width: 100%; height: 1px; background: #1f1f1f; z-index: 0; }
.week-event-block { position: absolute; width: 96%; left: 2%; border-radius: 6px; padding: 6px; font-size: 0.75rem; font-weight: 600; color: #fff; z-index: 2; box-shadow: 0 2px 8px rgba(0,0,0,0.4); background: linear-gradient(135deg, color-mix(in srgb, var(--event-color, #3b82f6) 85%, #0a0a0a) 0%, color-mix(in srgb, var(--event-color, #3b82f6) 50%, #0a0a0a) 100%); border-left: 3px solid var(--event-color, #3b82f6); cursor: pointer; transition: 0.1s; overflow: hidden; }
.week-event-block:hover { transform: scale(1.02); z-index: 5; box-shadow: 0 4px 12px rgba(0,0,0,0.6); }
.week-event-block .event-time { font-size: 0.65rem; opacity: 0.85; margin-bottom: 2px; font-weight: 700; }
.current-time-line { position: absolute; width: 100%; height: 2px; background: #ef4444; z-index: 5; left: 0; pointer-events: none; }
.current-time-dot { width: 8px; height: 8px; background: #ef4444; border-radius: 50%; position: absolute; left: -4px; top: -3px; }

/* --- RIGHT PANEL: EVENTS SIDEBAR --- */
.right-panel-header { background: #1e3a52; padding: 24px; color: #fff; border-bottom: 1px solid #1f1f1f; }
.right-panel-header h3 { margin: 0; font-size: 1.2rem; font-weight: 600; }
.right-panel-header p { margin: 4px 0 0 0; font-size: 0.8rem; color: #9ca3af; }
.right-panel-body { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; text-align: center; }

/* The 3D Binder Icon */
.empty-state-icon { width: 100px; height: 100px; background: #e5e7eb; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 20px; position: relative; box-shadow: 0 4px 15px rgba(0,0,0,0.3); }
.empty-state-icon::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 18px; background: #a8876a; border-radius: 12px 12px 0 0; z-index: 1; }
.empty-state-icon::after { content: ''; position: absolute; top: 12px; left: 10px; width: 80px; height: 2px; background: rgba(0,0,0,0.1); z-index: 2; }
.checkmark-svg { width: 50px; height: 50px; color: #ef4444; position: relative; z-index: 2; margin-top: 10px; }
.empty-state-text { color: #888; font-size: 1rem; font-weight: 600; }

/* Floating Action Button */
.fab-btn { position: absolute; bottom: 24px; right: 24px; width: 56px; height: 56px; background: #3b82f6; color: #fff; border: none; border-radius: 50%; font-size: 2rem; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 4px 16px rgba(59, 130, 246, 0.4); transition: 0.2s; z-index: 10; }
.fab-btn:hover { background: #2563eb; transform: translateY(-2px); }

/* --- MOBILE RESPONSIVE FIX --- */
@media (max-width: 900px) {
  .view-toggle-container {
    justify-content: center !important;
    padding: 0 0 12px 0 !important;
  }

  .week-split-layout {
    flex-direction: column !important;
    height: auto !important;
    gap: 12px !important;
  }

  .week-left-panel,
  .week-right-panel {
    flex: none !important;
    width: 100% !important;
    min-width: 0 !important;
  }

  .week-grid-scroll-area {
    max-height: 60vh !important;
    overflow: auto !important;
  }

  .week-day-headers,
  .week-grid-body {
    min-width: 620px !important;
  }

  .week-right-panel {
    min-height: 260px !important;
  }

  .fab-btn {
    width: 48px !important;
    height: 48px !important;
    font-size: 1.6rem !important;
    bottom: 16px !important;
    right: 16px !important;
  }

  .calendar-layout {
    flex-direction: column !important;
    gap: 12px !important;
  }

  .calendar-left,
  .calendar-right {
    width: 100% !important;
  }
}
</style>
`;

document.head.insertAdjacentHTML("beforeend", weekCSS);

let calCurrentDate = new Date();
let currentWeekOffset = 0;

// Global week events
let dummyEvents = [
    { dayIndex: 0, title: 'NPHY 172', start: '15:00', end: '16:00', color: '#3b82f6' },
    { dayIndex: 0, title: 'ALDE 122', start: '17:00', end: '18:00', color: '#8b5cf6' },
    { dayIndex: 1, title: 'Martial Arts', start: '16:00', end: '17:00', color: '#6b7280' },
    { dayIndex: 1, title: 'GYM MODE', start: '20:00', end: '21:00', color: '#a3e635' },
    { dayIndex: 0, title: 'MTHS 172', start: '08:00', end: '09:00', color: '#22c55e' },
    { dayIndex: 1, title: 'MTHS 171', start: '08:00', end: '09:00', color: '#84cc16' },
    { dayIndex: 1, title: 'APPM 172', start: '09:00', end: '10:00', color: '#ef4444' },
    { dayIndex: 3, title: 'CMPG 172', start: '09:00', end: '10:30', color: '#f59e0b' }
];

// ==========================================
// 1. MONTH VIEW
// ==========================================
export function renderSchoolCalendar() {
    const events = window.appEvents || [];
    const container = document.getElementById('view-school-calendar');
    if (!container) return;

    const year = calCurrentDate.getFullYear();
    const month = calCurrentDate.getMonth();
    const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const now = new Date();

    let rawFirstDay = new Date(year, month, 1).getDay();
    let firstDay = (rawFirstDay === 0) ? 6 : rawFirstDay - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let gridHTML = `
        <div class="view-toggle-container">
            <div class="view-toggle">
                <button class="toggle-btn" onclick="window.renderWeekView()">Week</button>
                <button class="toggle-btn active">Calendar</button>
            </div>
        </div>

        <div class="cal-header" style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 20px;">
            <button class="cal-nav-btn" onclick="changeSchoolMonth(-1)">‹</button>
            <h2>${monthNames[month]} ${year}</h2>
            <button class="cal-nav-btn" onclick="changeSchoolMonth(1)">›</button>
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

        const dayEvents = events.filter(e => {
            if (!e.deadline) return false;
            const eDate = new Date(e.deadline);
            return eDate.getDate() === d && eDate.getMonth() === month && eDate.getFullYear() === year;
        });

        let circleStyle = '';
        let cellBgStyle = '';

        if (dayEvents.length > 0) {
            const upcomingEv = dayEvents.find(e => new Date(e.deadline) >= new Date(now.getFullYear(), now.getMonth(), now.getDate()));
            const targetEvent = upcomingEv || dayEvents[0];
            const isAssessment = /test|exam|quiz|assessment/i.test(targetEvent.title || '') || (targetEvent.module && targetEvent.module !== 'General');

            const eventColor = isAssessment ? '#ef4444' : (targetEvent.color || '#ff8c00');
            const borderWidth = isAssessment ? '3px' : '2px';

            circleStyle = `style="border: ${borderWidth} solid ${eventColor}; color: #ffffff; ${!upcomingEv ? 'opacity: 0.6;' : ''}"`;
            cellBgStyle = `style="background: ${eventColor}22; border-color: #333;"`;
        }

        gridHTML += `
            <div class="cal-cell ${isToday ? 'cal-today' : ''}" ${cellBgStyle}>
                <div class="cal-date-num" ${circleStyle}>${d}</div>
            </div>
        `;
    }
    gridHTML += `</div>`;

    let listHTML = `
        <div class="cal-list-header">
            <div>
                <h3>Events</h3>
                <p>${monthNames[month]} ${year}</p>
            </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 10px; margin-top: 16px;">
    `;

    const monthEvents = events.filter(e => {
        if (!e.deadline) return false;
        const eDate = new Date(e.deadline);
        return eDate.getMonth() === month && eDate.getFullYear() === year;
    }).sort((a,b) => new Date(a.deadline) - new Date(b.deadline));

    if (monthEvents.length === 0) {
        listHTML += `<div class="cal-empty-msg">No events this month</div>`;
    } else {
        monthEvents.forEach(e => {
            const d = new Date(e.deadline);
            const dateStr = d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
            const isAssessment = /test|exam|quiz|assessment/i.test(e.title || '') || (e.module && e.module !== 'General');
            const eventColor = isAssessment ? '#ef4444' : (e.color || '#ff8c00');

            listHTML += `
                <div class="cal-event-row" style="border-left: 3px solid ${eventColor}; padding-left: 10px;">
                    <div class="cal-event-date" style="font-size: 0.8rem; color: #888;">${dateStr}</div>
                    <div class="cal-event-info">
                        <div class="cal-event-title" style="font-weight: bold;">${e.title || 'Event'}</div>
                        <div class="cal-event-module" style="font-size: 0.8rem; color: ${eventColor};">${e.module || 'General'}</div>
                    </div>
                </div>
            `;
        });
    }
    listHTML += `</div>`;

    container.innerHTML = `
        <div class="calendar-layout">
            <div class="calendar-left panel">${gridHTML}</div>
            <div class="calendar-right panel">${listHTML}</div>
        </div>
    `;
}

// ==========================================
// 2. WEEK VIEW (SPLIT LAYOUT)
// ==========================================
export function renderWeekView() {
    const container = document.getElementById('view-school-calendar');
    if (!container) return;

    const today = new Date();
    const currentDay = today.getDay() === 0 ? 6 : today.getDay() - 1;

    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - currentDay + (currentWeekOffset * 7));

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const monthNamesShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dateRangeStr = `${monthNamesShort[startOfWeek.getMonth()]} ${startOfWeek.getDate()} – ${monthNamesShort[endOfWeek.getMonth()]} ${endOfWeek.getDate()}`;

    let timeAxisHTML = '';
    for (let i = 0; i < 24; i++) {
        timeAxisHTML += `<div class="time-label">${String(i).padStart(2, '0')}:00</div>`;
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
            eventsInDay += `<div class="hour-line" style="top: ${i * 60}px;"></div>`;
        }

        const dayEvents = dummyEvents.filter(e => e.dayIndex === d);
        dayEvents.forEach((e, index) => {
            const startHour = parseInt(e.start.split(':')[0]);
            const startMin = parseInt(e.start.split(':')[1] || 0);
            const endHour = parseInt(e.end.split(':')[0]);
            const endMin = parseInt(e.end.split(':')[1] || 0);

            const topPx = (startHour * 60) + startMin;
            const durationPx = ((endHour * 60) + endMin) - topPx;

            eventsInDay += `
                <div class="week-event-block" style="top: ${topPx}px; height: ${durationPx}px; --event-color: ${e.color};" onclick="window.editWeekEvent('${e.title}', '${e.start} - ${e.end}')">
                    <div class="event-time">${e.start} - ${e.end}</div>
                    <div>${e.title}</div>
                </div>
            `;
        });

        let currentTimeLine = '';
        if (isToday) {
            const nowTopPx = (today.getHours() * 60) + today.getMinutes();
            currentTimeLine = `
                <div class="current-time-line" style="top: ${nowTopPx}px;">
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

    container.innerHTML = `
        <div class="view-toggle-container">
            <div class="view-toggle">
                <button class="toggle-btn active">Week</button>
                <button class="toggle-btn" onclick="window.renderSchoolCalendar()">Calendar</button>
            </div>
        </div>

        <div class="week-split-layout">
            <div class="week-left-panel">
                <div class="week-header">
                    <div class="week-header-left">
                        <button class="nav-arrow" id="btn-prev-week">‹</button>
                        <div class="week-date-range">${dateRangeStr}</div>
                        <button class="nav-arrow" id="btn-next-week">›</button>
                    </div>
                </div>

                <div class="week-grid-scroll-area" id="week-scroll-container">
                    <div class="week-day-headers">
                        ${headersHTML}
                    </div>
                    <div class="week-grid-body">
                        <div class="week-time-axis">
                            ${timeAxisHTML}
                        </div>
                        <div class="week-columns">
                            ${columnsHTML}
                        </div>
                    </div>
                </div>
            </div>

            <div class="week-right-panel">
                <div class="right-panel-header">
                    <h3>Events</h3>
                    <p>${dateRangeStr}</p>
                </div>
                <div class="right-panel-body">
                    <div class="empty-state-icon">
                        <svg class="checkmark-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    </div>
                    <div class="empty-state-text">No pending event</div>
                </div>

                <button class="fab-btn" title="Add Event" onclick="window.openAddEventModal()">+</button>
            </div>
        </div>
    `;

    setTimeout(() => {
        const scrollContainer = document.getElementById('week-scroll-container');
        if (scrollContainer) {
            scrollContainer.scrollTop = 7 * 60;
        }
    }, 50);

    document.getElementById('btn-prev-week').addEventListener('click', () => window.changeWeek(-1));
    document.getElementById('btn-next-week').addEventListener('click', () => window.changeWeek(1));
}

// ==========================================
// 3. NAVIGATION FUNCTIONS
// ==========================================
window.changeSchoolMonth = function(dir) {
    calCurrentDate.setMonth(calCurrentDate.getMonth() + dir);
    renderSchoolCalendar();
};

window.changeWeek = function(dir) {
    currentWeekOffset += dir;
    renderWeekView();
};

export function renderCalendar() {
    renderSchoolCalendar();
}

window.renderSchoolCalendar = renderSchoolCalendar;
window.renderWeekView = renderWeekView;

// ==========================================
// 4. EDIT MODAL LOGIC
// ==========================================
window.editWeekEvent = function(title, timeRange) {
    const parts = timeRange.split(' - ');
    const startVal = parts[0] || '08:00';
    const endVal = parts[1] || '09:00';

    const modalHTML = `
        <div id="eventEditModal" style="display: flex; position: fixed; inset: 0; background: rgba(0,0,0,0.8); z-index: 99999; align-items: center; justify-content: center; padding: 20px;">
            <div style="background: #141414; border: 1px solid #262626; border-radius: 16px; padding: 24px; width: 100%; max-width: 400px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid #1f1f1f; padding-bottom: 16px;">
                    <h3 style="color: #f5f5f5; margin: 0; font-size: 1.1rem;">Edit Session</h3>
                    <button onclick="document.getElementById('eventEditModal').remove()" style="background: transparent; border: none; color: #888; font-size: 1.5rem; cursor: pointer;">&times;</button>
                </div>

                <div style="margin-bottom: 16px;">
                    <label style="display: block; color: #888; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; margin-bottom: 8px;">Module / Activity</label>
                    <input type="text" id="editEventTitle" value="${title}" style="width: 100%; background: #0a0a0a; border: 1px solid #262626; border-radius: 8px; padding: 10px; color: #fff; font-family: inherit; font-size: 0.9rem; outline: none;">
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 24px;">
                    <div>
                        <label style="display: block; color: #888; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; margin-bottom: 8px;">Start</label>
                        <input type="time" id="editEventStart" value="${startVal}" style="width: 100%; background: #0a0a0a; border: 1px solid #262626; border-radius: 8px; padding: 10px; color: #fff; font-family: inherit; font-size: 0.9rem; outline: none;">
                    </div>
                    <div>
                        <label style="display: block; color: #888; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; margin-bottom: 8px;">End</label>
                        <input type="time" id="editEventEnd" value="${endVal}" style="width: 100%; background: #0a0a0a; border: 1px solid #262626; border-radius: 8px; padding: 10px; color: #fff; font-family: inherit; font-size: 0.9rem; outline: none;">
                    </div>
                </div>

                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button onclick="document.getElementById('eventEditModal').remove()" style="background: #1a1a1a; border: 1px solid #262626; color: #ccc; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-weight: 600;">Cancel</button>
                    <button onclick="window.saveWeekEvent('${title}', '${startVal}', '${endVal}')" style="background: #ff8c00; border: none; color: #fff; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-weight: 600;">Save Changes</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
};

window.saveWeekEvent = function(oldTitle, oldStart, oldEnd) {
    const newTitle = document.getElementById('editEventTitle').value;
    const newStart = document.getElementById('editEventStart').value;
    const newEnd = document.getElementById('editEventEnd').value;

    const ev = dummyEvents.find(e => e.title === oldTitle && e.start === oldStart && e.end === oldEnd);
    if (ev) {
        ev.title = newTitle || ev.title;
        ev.start = newStart || ev.start;
        ev.end = newEnd || ev.end;
    }

    document.getElementById('eventEditModal').remove();
    renderWeekView();
};

window.openAddEventModal = function() {
    const today = new Date();
    const currentDay = today.getDay() === 0 ? 6 : today.getDay() - 1;
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - currentDay + (currentWeekOffset * 7));
    const defaultDate = startOfWeek.toISOString().split('T')[0];

    const modalHTML = `
        <div id="eventEditModal" style="display: flex; position: fixed; inset: 0; background: rgba(0,0,0,0.8); z-index: 99999; align-items: center; justify-content: center; padding: 20px;">
            <div style="background: #141414; border: 1px solid #262626; border-radius: 16px; padding: 24px; width: 100%; max-width: 400px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid #1f1f1f; padding-bottom: 16px;">
                    <h3 style="color: #f5f5f5; margin: 0; font-size: 1.1rem;">Add New Session</h3>
                    <button onclick="document.getElementById('eventEditModal').remove()" style="background: transparent; border: none; color: #888; font-size: 1.5rem; cursor: pointer;">&times;</button>
                </div>

                <div style="margin-bottom: 16px;">
                    <label style="display: block; color: #888; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; margin-bottom: 8px;">Module / Activity</label>
                    <input type="text" id="addEventTitle" placeholder="e.g. MTHS 172 Study" style="width: 100%; background: #0a0a0a; border: 1px solid #262626; border-radius: 8px; padding: 10px; color: #fff; font-family: inherit; font-size: 0.9rem; outline: none;">
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
                    <div>
                        <label style="display: block; color: #888; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; margin-bottom: 8px;">Date</label>
                        <input type="date" id="addEventDate" value="${defaultDate}" style="width: 100%; background: #0a0a0a; border: 1px solid #262626; border-radius: 8px; padding: 10px; color: #fff; font-family: inherit; font-size: 0.9rem; outline: none;">
                    </div>
                    <div>
                        <label style="display: block; color: #888; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; margin-bottom: 8px;">Color</label>
                        <input type="color" id="addEventColor" value="#3b82f6" style="width: 100%; height: 42px; background: #0a0a0a; border: 1px solid #262626; border-radius: 8px; padding: 4px; cursor: pointer;">
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 24px;">
                    <div>
                        <label style="display: block; color: #888; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; margin-bottom: 8px;">Start Time</label>
                        <input type="time" id="addEventStart" value="08:00" style="width: 100%; background: #0a0a0a; border: 1px solid #262626; border-radius: 8px; padding: 10px; color: #fff; font-family: inherit; font-size: 0.9rem; outline: none;">
                    </div>
                    <div>
                        <label style="display: block; color: #888; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; margin-bottom: 8px;">End Time</label>
                        <input type="time" id="addEventEnd" value="09:00" style="width: 100%; background: #0a0a0a; border: 1px solid #262626; border-radius: 8px; padding: 10px; color: #fff; font-family: inherit; font-size: 0.9rem; outline: none;">
                    </div>
                </div>

                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button onclick="document.getElementById('eventEditModal').remove()" style="background: #1a1a1a; border: 1px solid #262626; color: #ccc; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-weight: 600;">Cancel</button>
                    <button onclick="window.saveNewWeekEvent()" style="background: #ff8c00; border: none; color: #fff; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-weight: 600;">Add to Calendar</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
};

window.saveNewWeekEvent = function() {
    const title = document.getElementById('addEventTitle').value;
    const dateStr = document.getElementById('addEventDate').value;
    const start = document.getElementById('addEventStart').value;
    const end = document.getElementById('addEventEnd').value;
    const color = document.getElementById('addEventColor').value;

    if (!title) {
        alert("Please enter a module or activity name.");
        return;
    }

    const parts = dateStr.split('-').map(Number);
    const selectedDate = new Date(parts[0], parts[1] - 1, parts[2]);
    const dayIndex = selectedDate.getDay() === 0 ? 6 : selectedDate.getDay() - 1;

    dummyEvents.push({
        dayIndex: dayIndex,
        title: title,
        start: start,
        end: end,
        color: color
    });

    document.getElementById('eventEditModal').remove();
    renderWeekView();
};