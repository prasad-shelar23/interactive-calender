// Calendar State
let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();
let rangeStart = null;
let rangeEnd = null;

// Month names
const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

// DOM Elements
let monthDisplay, yearDisplay, calendarGrid, prevMonthBtn, nextMonthBtn;
let generalNotesInput, rangeNotesInput, rangeLabelSpan, notesMonthLabel;

// Initialize Calendar
function init() {
    // Get DOM elements
    monthDisplay = document.getElementById('monthDisplay');
    yearDisplay = document.getElementById('yearDisplay');
    calendarGrid = document.getElementById('calendarGrid');
    prevMonthBtn = document.getElementById('prevMonth');
    nextMonthBtn = document.getElementById('nextMonth');
    generalNotesInput = document.getElementById('generalNotes');
    rangeNotesInput = document.getElementById('rangeNotes');
    rangeLabelSpan = document.getElementById('rangeLabel');
    notesMonthLabel = document.getElementById('notesMonthLabel');
    
    attachEventListeners();
    renderCalendar();
    loadNotes();
}

// Render Calendar Grid
function renderCalendar() {
    // Update header
    monthDisplay.textContent = monthNames[currentMonth];
    yearDisplay.textContent = currentYear;
    notesMonthLabel.textContent = `${monthNames[currentMonth]} ${currentYear}`;
    
    // Clear calendar grid
    calendarGrid.innerHTML = '';
    
    // Get first day of month and total days
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();
    
    // Calculate total cells needed
    const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
    
    // Today's date for highlighting
    const today = new Date();
    const isCurrentMonth = today.getMonth() === currentMonth && today.getFullYear() === currentYear;
    const todayDate = today.getDate();
    
    // Render days
    for (let i = 0; i < totalCells; i++) {
        const dayCell = document.createElement('div');
        dayCell.classList.add('day-cell');
        
        let dayNumber;
        let dateObj;
        
        if (i < firstDay) {
            // Previous month days
            dayNumber = daysInPrevMonth - firstDay + i + 1;
            dayCell.classList.add('other-month');
            dateObj = new Date(currentYear, currentMonth - 1, dayNumber);
        } else if (i >= firstDay + daysInMonth) {
            // Next month days
            dayNumber = i - firstDay - daysInMonth + 1;
            dayCell.classList.add('other-month');
            dateObj = new Date(currentYear, currentMonth + 1, dayNumber);
        } else {
            // Current month days
            dayNumber = i - firstDay + 1;
            dateObj = new Date(currentYear, currentMonth, dayNumber);
            
            // Highlight today
            if (isCurrentMonth && dayNumber === todayDate) {
                dayCell.classList.add('today');
            }
            
            // Add click event for current month days only
            dayCell.addEventListener('click', () => handleDayClick(dateObj));
            dayCell.setAttribute('data-testid', `day-cell-${dayNumber}`);
        }
        
        dayCell.textContent = dayNumber;
        
        // Check if this day is in selected range
        if (rangeStart && rangeEnd) {
            const cellTime = dateObj.getTime();
            const startTime = rangeStart.getTime();
            const endTime = rangeEnd.getTime();
            
            if (cellTime === startTime) {
                dayCell.classList.add('range-start');
            } else if (cellTime === endTime) {
                dayCell.classList.add('range-end');
            } else if (cellTime > startTime && cellTime < endTime) {
                dayCell.classList.add('range-middle');
            }
        } else if (rangeStart) {
            const cellTime = dateObj.getTime();
            const startTime = rangeStart.getTime();
            if (cellTime === startTime) {
                dayCell.classList.add('range-start');
            }
        }
        
        calendarGrid.appendChild(dayCell);
    }
}

// Handle Day Click for Range Selection
function handleDayClick(date) {
    if (!rangeStart || (rangeStart && rangeEnd)) {
        // First click or reset after complete range
        rangeStart = date;
        rangeEnd = null;
        rangeNotesInput.disabled = true;
        rangeLabelSpan.textContent = '';
        // Clear range notes when starting new selection
        rangeNotesInput.value = '';
    } else {
        // Second click - set end date
        if (date.getTime() < rangeStart.getTime()) {
            // If end is before start, swap them
            rangeEnd = rangeStart;
            rangeStart = date;
        } else if (date.getTime() === rangeStart.getTime()) {
            // Clicking same date - reset
            rangeStart = null;
            rangeEnd = null;
            rangeNotesInput.disabled = true;
            rangeLabelSpan.textContent = '';
            rangeNotesInput.value = '';
        } else {
            rangeEnd = date;
        }
        
        // Enable range notes if we have a complete range
        if (rangeStart && rangeEnd) {
            rangeNotesInput.disabled = false;
            updateRangeLabel();
            loadRangeNotes();
        }
    }
    
    renderCalendar();
}

// Update Range Label
function updateRangeLabel() {
    if (rangeStart && rangeEnd) {
        const startStr = formatDate(rangeStart);
        const endStr = formatDate(rangeEnd);
        rangeLabelSpan.textContent = `(${startStr} - ${endStr})`;
    } else {
        rangeLabelSpan.textContent = '';
    }
}

// Format Date for Display
function formatDate(date) {
    const month = monthNames[date.getMonth()].substring(0, 3);
    const day = date.getDate();
    return `${month} ${day}`;
}

// Navigation Functions
function previousMonth() {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    renderCalendar();
    loadGeneralNotes();
}

function nextMonth() {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    renderCalendar();
    loadGeneralNotes();
}

// Local Storage Functions
function getMonthKey() {
    return `calendar_dark_month_${currentYear}_${currentMonth}`;
}

function getRangeKey() {
    if (!rangeStart || !rangeEnd) return null;
    const startKey = rangeStart.getTime();
    const endKey = rangeEnd.getTime();
    return `calendar_dark_range_${startKey}_${endKey}`;
}

function saveGeneralNotes() {
    const monthKey = getMonthKey();
    try {
        localStorage.setItem(monthKey, generalNotesInput.value);
        console.log('General notes saved:', monthKey);
    } catch (e) {
        console.error('Failed to save general notes:', e);
    }
}

function loadGeneralNotes() {
    const monthKey = getMonthKey();
    try {
        const savedNotes = localStorage.getItem(monthKey);
        generalNotesInput.value = savedNotes || '';
        console.log('General notes loaded:', monthKey);
    } catch (e) {
        console.error('Failed to load general notes:', e);
        generalNotesInput.value = '';
    }
}

function saveRangeNotes() {
    const rangeKey = getRangeKey();
    if (rangeKey) {
        try {
            localStorage.setItem(rangeKey, rangeNotesInput.value);
            console.log('Range notes saved:', rangeKey);
        } catch (e) {
            console.error('Failed to save range notes:', e);
        }
    }
}

function loadRangeNotes() {
    const rangeKey = getRangeKey();
    if (rangeKey) {
        try {
            const savedNotes = localStorage.getItem(rangeKey);
            rangeNotesInput.value = savedNotes || '';
            console.log('Range notes loaded:', rangeKey);
        } catch (e) {
            console.error('Failed to load range notes:', e);
            rangeNotesInput.value = '';
        }
    } else {
        rangeNotesInput.value = '';
    }
}

function loadNotes() {
    loadGeneralNotes();
    loadRangeNotes();
}

// Attach Event Listeners
function attachEventListeners() {
    if (prevMonthBtn) prevMonthBtn.addEventListener('click', previousMonth);
    if (nextMonthBtn) nextMonthBtn.addEventListener('click', nextMonth);
    
    if (generalNotesInput) {
        generalNotesInput.addEventListener('input', saveGeneralNotes);
        generalNotesInput.addEventListener('change', saveGeneralNotes);
    }
    
    if (rangeNotesInput) {
        rangeNotesInput.addEventListener('input', saveRangeNotes);
        rangeNotesInput.addEventListener('change', saveRangeNotes);
    }
}

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

document.getElementById('saveNoteBtn').addEventListener('click', function() {
    let note = prompt("Enter your note to save:");
    if (note && note.trim() !== "") {
        // Save to local storage as an example
        let notes = JSON.parse(localStorage.getItem('notes') || "[]");
        notes.push(note);
        localStorage.setItem('notes', JSON.stringify(notes));
        alert("Note saved!");
    } else {
        alert("No note entered.");
    }
});