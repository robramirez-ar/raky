// ============================================
// STATE MANAGEMENT & CONFIG
// ============================================
const STORAGE_KEY = 'workout_tracker_elite_v2'; // Bumped version for new schema
const HISTORY_KEY = 'elite_history';

// AUDIO: Ding ultra limpio codificado en base64 para uso offline. (Short pure sine ding)
const DING_AUDIO = new Audio('data:audio/mp3;base64,//OExAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//OExEAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq...'); 
// Nota: Un beep base64 real es muy largo para pegar directo, usamos la Web Audio API que es mejor y más ligera.

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playDing() {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
    osc.frequency.exponentialRampToValueAtTime(110, audioCtx.currentTime + 0.5);
    gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.5);
}


function getProgress() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
}

function saveProgress(progress) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    updateGlobalMetrics();
}

function getHistory() {
    const saved = localStorage.getItem(HISTORY_KEY);
    return saved ? JSON.parse(saved) : [];
}

function saveHistory(history) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

function getThumbnailURL(index, day) {
    const images = [
        "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&q=80&w=200", // Barbell
        "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=200", // Ropes
        "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=200", // Squats
        "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&q=80&w=200", // Gym dark
        "https://images.unsplash.com/photo-1605296867304-46d5465a13f1?auto=format&fit=crop&q=80&w=200", // Plates
        "https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&q=80&w=200"  // Hex dumbbells
    ];
    const seed = (day * index + day + index) % images.length;
    return images[seed];
}


// ============================================
// GLOBAL DOM VARIABLES
// ============================================
let currentDayIndex = null;
let timerInterval = null;

const daySelector = document.getElementById('day-selector');
const exerciseList = document.getElementById('exercise-list');
const dayTitle = document.getElementById('day-title');
const dayHeader = document.getElementById('day-header');
const dayProgressBadge = document.getElementById('day-progress-badge');

const globalRing = document.getElementById('global-ring');
const globalPercent = document.getElementById('global-percent');
const toast = document.getElementById('toast');
const toastText = document.getElementById('toast-text');

// Timer DOM
const restTimerEl = document.getElementById('rest-timer');
const timerTextEl = document.getElementById('timer-text');
const timerRingFg = document.getElementById('timer-ring-fg');

// Init Ring
const circleRadius = globalRing.r.baseVal.value;
const circumference = circleRadius * 2 * Math.PI;
globalRing.style.strokeDasharray = `${circumference} ${circumference}`;

// Set Current Date in Header
const dateString = new Date().toLocaleDateString('es-ES', { weekday: 'long', month: 'short', day: 'numeric' });
document.getElementById('current-date').textContent = dateString;


// ============================================
// LOGIC: Metrics & Timer
// ============================================

function updateGlobalMetrics() {
    const progress = getProgress();
    const totalExercises = workoutData.reduce((acc, day) => acc + day.exercises.length, 0);
    // Count only completed status
    const completedExercises = Object.values(progress).filter(p => p.completed).length; 
    
    let percent = 0;
    if (totalExercises > 0) percent = (completedExercises / totalExercises) * 100;
    
    const offset = circumference - (percent / 100) * circumference;
    globalRing.style.strokeDashoffset = offset;
    globalPercent.textContent = `${Math.round(percent)}%`;
}

function updateDayMetrics() {
    if (currentDayIndex === null) return;
    const progress = getProgress();
    const dayData = workoutData[currentDayIndex];
    let completedInDay = 0;
    const totalInDay = dayData.exercises.length;

    dayData.exercises.forEach(ex => { 
        if (progress[ex.id] && progress[ex.id].completed) completedInDay++; 
    });
    dayProgressBadge.textContent = `${completedInDay}/${totalInDay} Completado`;
    
    // Toggle finish button visibility
    const finishBtn = document.getElementById('finish-btn');
    if (finishBtn) {
        if (completedInDay === totalInDay && totalInDay > 0) {
            finishBtn.classList.remove('hidden');
        } else {
            finishBtn.classList.add('hidden');
        }
    }
}

function startRestTimer(seconds = 90) {
    clearInterval(timerInterval);
    restTimerEl.classList.add('active');
    
    let timeLeft = seconds;
    const timerCircumference = 16 * 2 * Math.PI;
    timerRingFg.style.strokeDasharray = `${timerCircumference} ${timerCircumference}`;
    
    timerTextEl.textContent = timeLeft;
    
    timerInterval = setInterval(() => {
        timeLeft--;
        timerTextEl.textContent = timeLeft;
        
        let percent = (timeLeft / seconds) * 100;
        let offset = timerCircumference - (percent / 100) * timerCircumference;
        timerRingFg.style.strokeDashoffset = offset;
        
        if (timeLeft <= 0) {
            stopTimer();
            playDing();
            triggerToast("¡Tiempo de descanso finalizado!");
            if (window.navigator && window.navigator.vibrate) window.navigator.vibrate([200, 100, 200]);
        }
    }, 1000);
}

window.stopTimer = function() {
    clearInterval(timerInterval);
    restTimerEl.classList.remove('active');
}

window.toggleTech = function(id) {
    const content = document.getElementById(`tech-${id}`);
    content.classList.toggle('open');
}

window.saveExerciseData = function(id) {
    const weightVal = document.getElementById(`weight-${id}`).value;
    const repsVal = document.getElementById(`reps-${id}`).value;
    
    // 1RM Calculation (Epley)
    const ermBadge = document.getElementById(`erm-${id}`);
    const w = parseFloat(weightVal);
    const r = parseInt(repsVal);
    if (ermBadge) {
        if (!isNaN(w) && !isNaN(r) && r > 0 && w > 0) {
            const erm = Math.round(w * (1 + (r / 30)));
            ermBadge.textContent = `🏆 1RM Est: ${erm} kg`;
            ermBadge.style.display = 'block';
        } else {
            ermBadge.style.display = 'none';
        }
    }
    
    const progress = getProgress();
    if (!progress[id]) progress[id] = {};
    progress[id].weight = weightVal;
    progress[id].reps = repsVal;
    saveProgress(progress);
}

window.toggleExerciseLog = function(id) {
    const progress = getProgress();
    if (!progress[id]) progress[id] = {};

    const isCompleted = progress[id].completed;
    const card = document.getElementById(`card-${id}`);
    const btn = card.querySelector('.btn-log');
    
    // Save current weight and reps values automatically
    const weightVal = document.getElementById(`weight-${id}`).value;
    const repsVal = document.getElementById(`reps-${id}`).value;
    progress[id].weight = weightVal;
    progress[id].reps = repsVal;

    if (isCompleted) {
        progress[id].completed = false;
        card.classList.remove('completed');
        btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 8 12 12 14 14"></polyline></svg> Registrar`;
    } else {
        progress[id].completed = true;
        card.classList.add('completed');
        btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg> ¡Hecho!`;
        
        triggerToast("Serie registrada");
        playDing();
        if (window.navigator && window.navigator.vibrate) window.navigator.vibrate(50);
        
        // Start rest timer automatically
        startRestTimer(90); // 90 seconds by default
    }
    saveProgress(progress);
    updateDayMetrics();
}

function triggerToast(message) {
    toastText.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}

function parseEliteTags(text, name) {
    const t = (text + " " + name).toUpperCase();
    let html = "";
    if (t.includes('BISERIE')) html += '<span class="ex-tag tag-bi">BISERIE</span>';
    if (t.includes('REST-PAUSE') || t.includes('REST PAUSE')) html += '<span class="ex-tag tag-rp">REST-PAUSE</span>';
    return html;
}


// ============================================
// RENDERERS
// ============================================

function renderWeekSelector() {
    daySelector.innerHTML = '';
    const dayNames = ["LUN", "MAR", "MIE", "JUE", "VIE", "SAB", "DOM"];

    workoutData.forEach((day, index) => {
        const btn = document.createElement('div');
        btn.className = 'day-card';
        const nameFallback = dayNames[index % 7];
        
        btn.innerHTML = `
            <span class="day-card-label">${nameFallback}</span>
            <span class="day-card-number">D${day.day}</span>
        `;
        btn.onclick = () => renderExerciseFeed(index);
        daySelector.appendChild(btn);
    });
}

function renderExerciseFeed(dayIndex) {
    currentDayIndex = dayIndex;
    const dayData = workoutData[dayIndex];
    const progress = getProgress();
    
    document.querySelectorAll('.day-card').forEach((card, idx) => {
        if (idx === dayIndex) {
            card.classList.add('active');
            card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        } else {
            card.classList.remove('active');
        }
    });

    dayHeader.style.display = 'block';
    dayTitle.textContent = dayData.title;
    exerciseList.innerHTML = '';
    
    dayData.exercises.forEach((ex, idx) => {
        const progData = progress[ex.id] || {};
        const isCompleted = progData.completed;
        const weightVal = progData.weight || '';
        const repsVal = progData.reps || '';

        const tags = parseEliteTags(ex.notes, ex.name);
        const bgImgURL = getThumbnailURL(idx, dayData.day);

        let cleanName = ex.name.replace(/BISERIE/i, '').replace(/REST-PAUSE/i,'');
        let cleanSets = ex.sets.replace(/Efec:/gi, 'Efectivas:').replace(/Aprox:/gi,'Aprox:');

        const card = document.createElement('article');
        card.className = `ex-card ${isCompleted ? 'completed' : ''}`;
        card.id = `card-${ex.id}`;
        
        const btnLogContent = isCompleted ? 
            `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg> ¡Hecho!` : 
            `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 8 12 12 14 14"></polyline></svg> Registrar`;

        let ermHtml = '';
        if (weightVal && repsVal) {
            const w = parseFloat(weightVal);
            const r = parseInt(repsVal);
            if (!isNaN(w) && !isNaN(r) && r > 0 && w > 0) {
                const erm = Math.round(w * (1 + (r / 30)));
                ermHtml = `<div class="erm-badge" id="erm-${ex.id}" style="font-size: 0.75rem; color: var(--accent); font-weight:700; margin-top:4px;">🏆 1RM Est: ${erm} kg</div>`;
            }
        } else {
            ermHtml = `<div class="erm-badge" id="erm-${ex.id}" style="display:none; font-size: 0.75rem; color: var(--accent); font-weight:700; margin-top:4px;"></div>`;
        }

        card.innerHTML = `
            <div class="ex-card-header">
                <div class="ex-thumbnail" style="background-image: url('${bgImgURL}')"></div>
                <div class="ex-info">
                    ${tags ? `<div class="tags-row">${tags}</div>` : ''}
                    <h3 class="ex-title">${cleanName}</h3>
                    <p class="ex-sets">${cleanSets}</p>
                    ${ermHtml}
                </div>
            </div>
            
            <div class="ex-progression">
                <div class="input-group">
                    <label>Peso (Kg)</label>
                    <input type="number" id="weight-${ex.id}" placeholder="0.0" value="${weightVal}" oninput="saveExerciseData('${ex.id}')">
                </div>
                <div class="input-group">
                    <label>Repes</label>
                    <input type="number" id="reps-${ex.id}" placeholder="0" value="${repsVal}" oninput="saveExerciseData('${ex.id}')">
                </div>
            </div>

            <div class="ex-card-footer">
                <button class="btn-tech" onclick="toggleTech('${ex.id}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                    Técnica
                </button>
                <button class="btn-log ${isCompleted ? 'action-complete' : ''}" onclick="toggleExerciseLog('${ex.id}')">
                    ${btnLogContent}
                </button>
            </div>
            <div class="tech-details" id="tech-${ex.id}">
                ${ex.notes}
            </div>
        `;
        
        exerciseList.appendChild(card);
    });

    updateDayMetrics();
}

// ============================================
// VIEW SWITCHING
// ============================================
window.switchView = function(viewName, event) {
    if (event) event.preventDefault();
    
    // Hide all views
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    
    // Show selected view
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.remove('hidden');
    
    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    const activeNav = document.querySelector(`.nav-item[data-view="${viewName}"]`);
    if (activeNav) activeNav.classList.add('active');
    
    // Update header title based on view
    const headerTitle = document.getElementById('header-title');
    if (viewName === 'hoy') {
        headerTitle.textContent = 'Bienvenido, Atleta';
        if (typeof requestWakeLock === 'function') requestWakeLock();
    } else {
        if (typeof releaseWakeLock === 'function') releaseWakeLock();
    }

    switch(viewName) {
        case 'plan': headerTitle.textContent = 'Plan Semanal'; renderPlanView(); break;
        case 'datos': headerTitle.textContent = 'Tus Datos'; renderStatsView(); break;
        case 'tu': headerTitle.textContent = 'Tu Perfil'; break;
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================
// SETTINGS: Rest Time, Sound, Reset
// ============================================
let restTimeSetting = parseInt(localStorage.getItem('rest_time_setting') || '90');
let soundEnabled = localStorage.getItem('sound_enabled') !== 'false';

// Update display on load
function updateRestTimeDisplay() {
    const el = document.getElementById('rest-time-display');
    if (el) el.textContent = `${restTimeSetting}s`;
}

function updateSoundToggle() {
    const btn = document.getElementById('sound-toggle');
    if (btn) {
        btn.textContent = soundEnabled ? 'ON' : 'OFF';
        btn.className = soundEnabled ? 'toggle-btn active' : 'toggle-btn off';
    }
}

window.changeRestTime = function(delta) {
    restTimeSetting = Math.max(15, Math.min(300, restTimeSetting + delta));
    localStorage.setItem('rest_time_setting', restTimeSetting);
    updateRestTimeDisplay();
}

window.toggleSound = function() {
    soundEnabled = !soundEnabled;
    localStorage.setItem('sound_enabled', soundEnabled);
    updateSoundToggle();
}

window.resetAllData = function() {
    if (confirm('¿Estás seguro? Se borrarán todos tus registros de peso, repeticiones e historial permanentemente.')) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(HISTORY_KEY);
        updateGlobalMetrics();
        if (currentDayIndex !== null) renderExerciseFeed(currentDayIndex);
        triggerToast('Progreso e historial reiniciados');
    }
}

// Override startRestTimer to use setting
const _originalStartRestTimer = startRestTimer;
startRestTimer = function(seconds) {
    _originalStartRestTimer(restTimeSetting || seconds);
}

// Override playDing to respect sound setting  
const _originalPlayDing = playDing;
function playDingSafe() {
    if (soundEnabled) _originalPlayDing();
}
// Re-assign global playDing
window.playDing = playDingSafe;

window.finishWorkout = function() {
    if (currentDayIndex === null) return;
    const dayData = workoutData[currentDayIndex];
    const progress = getProgress();
    const history = getHistory();
    
    // Save to history
    const sessionRecord = {
        id: Date.now(),
        date: new Date().toISOString(),
        dayTitle: dayData.title,
        day: dayData.day,
        exercises: dayData.exercises.map(ex => {
            const p = progress[ex.id] || {};
            return {
                id: ex.id,
                name: ex.name,
                weight: p.weight || 0,
                reps: p.reps || 0
            };
        })
    };
    history.push(sessionRecord);
    saveHistory(history);
    
    // Uncheck completion but KEEP weights and reps!
    dayData.exercises.forEach(ex => {
        if (progress[ex.id]) {
            progress[ex.id].completed = false;
        }
    });
    saveProgress(progress);
    
    // Confetti effect
    if (typeof window.confetti === 'function') {
        window.confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#34c759', '#2e8af6', '#ffffff']
        });
    }
    
    playDingSafe();
    triggerToast('¡Entrenamiento Guardado en el Historial!');
    setTimeout(() => {
        switchView('datos');
    }, 1500);
}

// ============================================
// PLAN VIEW RENDERER
// ============================================
function renderPlanView() {
    const container = document.getElementById('plan-content');
    if (!container) return;
    container.innerHTML = '';
    const progress = getProgress();
    
    workoutData.forEach((day, index) => {
        const totalEx = day.exercises.length;
        let completedEx = 0;
        day.exercises.forEach(ex => {
            if (progress[ex.id] && progress[ex.id].completed) completedEx++;
        });
        const percent = totalEx > 0 ? (completedEx / totalEx) * 100 : 0;
        const isDone = completedEx === totalEx && totalEx > 0;
        
        const card = document.createElement('div');
        card.className = 'plan-day-card';
        card.onclick = () => { switchView('hoy'); setTimeout(() => renderExerciseFeed(index), 100); };
        
        card.innerHTML = `
            <div class="plan-day-top">
                <span class="plan-day-name">Día ${day.day} · ${day.title}</span>
                <span class="plan-day-badge ${isDone ? 'done' : ''}">${isDone ? '✓ Completo' : `${completedEx}/${totalEx}`}</span>
            </div>
            <div class="plan-progress-bar">
                <div class="plan-progress-fill" style="width: ${percent}%"></div>
            </div>
            <div class="plan-exercises-preview">
                ${day.exercises.map(ex => {
                    const isComp = progress[ex.id] && progress[ex.id].completed;
                    return `<span class="plan-ex-chip" style="${isComp ? 'opacity:0.5;text-decoration:line-through;' : ''}">${ex.name.split('.').pop().trim().substring(0, 25)}</span>`;
                }).join('')}
            </div>
        `;
        container.appendChild(card);
    });
}

// ============================================
// DATOS/STATS VIEW RENDERER
// ============================================
function renderStatsView() {
    const statsGrid = document.getElementById('stats-grid');
    const weightHistory = document.getElementById('weight-history');
    if (!statsGrid || !weightHistory) return;
    
    const history = getHistory();
    const progress = getProgress();
    const totalExercises = workoutData.reduce((acc, day) => acc + day.exercises.length, 0);
    const completedExercises = Object.values(progress).filter(p => p.completed).length;
    const totalSessions = history.length;
    
    let maxWeight = 0;
    history.forEach(session => {
        session.exercises.forEach(ex => {
            const w = parseFloat(ex.weight);
            if (!isNaN(w) && w > maxWeight) maxWeight = w;
        });
    });
    
    statsGrid.innerHTML = `
        <div class="stat-card">
            <div class="stat-value accent">${totalSessions}</div>
            <div class="stat-label">Entrenos Logrados</div>
        </div>
        <div class="stat-card">
            <div class="stat-value green">${completedExercises}</div>
            <div class="stat-label">Ejercicios Hoy</div>
        </div>
        <div class="stat-card">
            <div class="stat-value orange">${totalExercises}</div>
            <div class="stat-label">Total Plan</div>
        </div>
        <div class="stat-card">
            <div class="stat-value accent">${maxWeight > 0 ? maxWeight + ' kg' : '—'}</div>
            <div class="stat-label">Peso Máx Absoluto</div>
        </div>
    `;
    
    // Weight history from elite_history
    weightHistory.innerHTML = '';
    const reversedHistory = [...history].reverse(); // newest first
    
    reversedHistory.forEach(session => {
        const sessionDate = new Date(session.date).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
        
        const header = document.createElement('h4');
        header.style.margin = '20px 0 10px';
        header.style.fontSize = '0.9rem';
        header.style.color = 'var(--accent)';
        header.textContent = `${sessionDate} - Día ${session.day}: ${session.dayTitle}`;
        weightHistory.appendChild(header);
        
        session.exercises.forEach(ex => {
            if (ex.weight || ex.reps) {
                const item = document.createElement('div');
                item.className = 'wh-item';
                item.innerHTML = `
                    <span class="wh-name">${ex.name.split('.').pop().trim()}</span>
                    <div class="wh-data">
                        ${ex.weight ? `<span class="wh-pill weight">${ex.weight} kg</span>` : ''}
                        ${ex.reps ? `<span class="wh-pill reps">${ex.reps} reps</span>` : ''}
                    </div>
                `;
                weightHistory.appendChild(item);
            }
        });
    });
    
    if (history.length === 0) {
        weightHistory.innerHTML = '<div class="empty-state"><p>Aún no has registrado ningún entreno finalizado. ¡Dale caña!</p></div>';
    }
}

// ============================================
// WAKE LOCK & SWIPE GESTURES
// ============================================
let wakeLock = null;
async function requestWakeLock() {
    try {
        if ('wakeLock' in navigator) {
            wakeLock = await navigator.wakeLock.request('screen');
        }
    } catch (err) {
        console.log('Wake Lock request failed', err);
    }
}
function releaseWakeLock() {
    if (wakeLock !== null) {
        wakeLock.release().then(() => { wakeLock = null; });
    }
}
document.addEventListener('visibilitychange', () => {
    if (wakeLock !== null && document.visibilityState === 'visible') {
        requestWakeLock();
    }
});

let touchStartX = 0;
let touchEndX = 0;
const viewsArray = ['hoy', 'plan', 'datos', 'tu'];

function handleSwipe() {
    const swipeThreshold = 80;
    if (touchEndX < touchStartX - swipeThreshold) {
        // Swipe left
        const activeNav = document.querySelector('.nav-item.active');
        if (activeNav) {
            const currentView = activeNav.getAttribute('data-view');
            const currentIndex = viewsArray.indexOf(currentView);
            if (currentIndex < viewsArray.length - 1) {
                switchView(viewsArray[currentIndex + 1]);
            }
        }
    }
    if (touchEndX > touchStartX + swipeThreshold) {
        // Swipe right
        const activeNav = document.querySelector('.nav-item.active');
        if (activeNav) {
            const currentView = activeNav.getAttribute('data-view');
            const currentIndex = viewsArray.indexOf(currentView);
            if (currentIndex > 0) {
                switchView(viewsArray[currentIndex - 1]);
            }
        }
    }
}

document.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
}, {passive: true});

document.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
}, {passive: true});

// ============================================
// BOOTSTRAP
// ============================================
function init() {
    updateGlobalMetrics();
    renderWeekSelector();
    updateRestTimeDisplay();
    updateSoundToggle();
}

document.addEventListener("DOMContentLoaded", init);
