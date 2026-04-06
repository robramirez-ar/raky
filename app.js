// State Management
const STORAGE_KEY = 'workout_tracker_progress';

// Load progress from localStorage
// Format: { "d1-e1": true, "d2-e2": true }
function getProgress() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
}

function saveProgress(progress) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    updateGlobalProgress();
}

function toggleExercise(id) {
    const progress = getProgress();
    if (progress[id]) {
        delete progress[id];
    } else {
        progress[id] = true;
        showToast("¡Ejercicio completado!");
    }
    saveProgress(progress);
    renderDayList(currentDayIndex);
}

// Global Variables
let currentDayIndex = null;

// DOM Elements
const daySelector = document.getElementById('day-selector');
const exerciseList = document.getElementById('exercise-list');
const dayTitle = document.getElementById('day-title');
const dayProgressBar = document.getElementById('day-progress-bar');
const globalProgressCircle = document.getElementById('global-progress');
const globalProgressText = document.getElementById('global-progress-text');
const toast = document.getElementById('toast');

// Initialize Progress Ring
const circleRadius = globalProgressCircle.r.baseVal.value;
const circumference = circleRadius * 2 * Math.PI;
globalProgressCircle.style.strokeDasharray = `${circumference} ${circumference}`;

function setProgressRing(percent) {
    const offset = circumference - percent / 100 * circumference;
    globalProgressCircle.style.strokeDashoffset = offset;
    globalProgressText.textContent = `${Math.round(percent)}%`;
}

// Calculate Progress
function updateGlobalProgress() {
    const progress = getProgress();
    const totalExercises = workoutData.reduce((acc, day) => acc + day.exercises.length, 0);
    const completedExercises = Object.keys(progress).length;
    
    let percent = 0;
    if (totalExercises > 0) {
        percent = (completedExercises / totalExercises) * 100;
    }
    
    setProgressRing(percent);
}

// Render Days Navigation
function renderDaySelector() {
    daySelector.innerHTML = '';
    workoutData.forEach((day, index) => {
        const btn = document.createElement('button');
        btn.className = 'day-btn';
        btn.textContent = `Día ${day.day}`;
        btn.onclick = () => renderDayList(index);
        daySelector.appendChild(btn);
    });
}

// Render Exercises for a selected day
function renderDayList(dayIndex) {
    currentDayIndex = dayIndex;
    const dayData = workoutData[dayIndex];
    const progress = getProgress();
    
    // Update active button state
    document.querySelectorAll('.day-btn').forEach((btn, idx) => {
        if (idx === dayIndex) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Update Header
    dayTitle.textContent = `Día ${dayData.day}: ${dayData.title}`;

    // Calculate daily progress
    let completedInDay = 0;
    const totalInDay = dayData.exercises.length;

    // Render List
    exerciseList.innerHTML = '';
    
    dayData.exercises.forEach((ex, idx) => {
        const isCompleted = progress[ex.id];
        if (isCompleted) completedInDay++;

        // Render Tag if Biserie detected in notes or name
        const isBiserie = ex.notes.toUpperCase().includes('BISERIE') || ex.name.toUpperCase().includes('BISERIE');
        
        // Clean biserie word from notes to avoid redundancy if tag is shown
        let cleanNotes = ex.notes.replace(/BISERIE/i, '').trim();

        const card = document.createElement('div');
        card.className = `exercise-card ${isCompleted ? 'completed' : ''}`;
        
        card.innerHTML = `
            <div class="exercise-checkbox-container">
                <button class="checkbox-btn" aria-label="Marcar como completado" onclick="toggleExercise('${ex.id}')">
                    <svg viewBox="0 0 24 24">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </button>
            </div>
            <div class="exercise-info">
                ${isBiserie ? '<span class="biserie-tag">Biserie</span>' : ''}
                <h3 class="exercise-title">${ex.name}</h3>
                <div class="exercise-sets">${ex.sets}</div>
                <div class="exercise-notes">${cleanNotes}</div>
            </div>
        `;
        
        // Also allow clicking the whole card to toggle (optional, but checkbox is better for precision)
        // If we want the whole card clickable, we could add event listener here.

        // Setup delay animation for initial render
        card.style.animation = `fadeInUp 0.4s ease forwards ${idx * 0.05}s`;
        card.style.opacity = '0';
        
        exerciseList.appendChild(card);
    });

    // Update Day Progress Bar
    const dayPercent = totalInDay === 0 ? 0 : (completedInDay / totalInDay) * 100;
    dayProgressBar.style.width = `${dayPercent}%`;
}

// Setup simple CSS Animation for cards
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);

// Toast Notification Logic
let toastTimeout;
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// Initializer
function init() {
    updateGlobalProgress();
    renderDaySelector();
}

// Start App
init();
