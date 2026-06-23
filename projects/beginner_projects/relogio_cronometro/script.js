/**
 * Time Tools: Clock, Stopwatch, and Timer
 * Handles tab switching and logic for three distinct time-based utilities.
 */

class TimeTools {
    constructor() {
        // Tab State
        this.activeTab = 'clock';

        // Stopwatch State
        this.swInterval = null;
        this.swStartTime = 0;
        this.swElapsedTime = 0;
        this.swIsRunning = false;
        this.laps = [];

        // Timer State
        this.timerInterval = null;
        this.timerSecondsLeft = 0;
        this.timerIsRunning = false;
        this.timerIsPaused = false;

        // DOM Elements - Navigation
        this.tabBtns = document.querySelectorAll('.tab-btn');
        this.tabPanels = document.querySelectorAll('.tab-panel');

        // DOM Elements - Clock
        this.clockTime = document.getElementById('clock-time');
        this.clockDate = document.getElementById('clock-date');

        // DOM Elements - Stopwatch
        this.stopwatchTime = document.getElementById('stopwatch-time');
        this.swStartPauseBtn = document.getElementById('sw-start-pause');
        this.swPlayIcon = document.getElementById('sw-play-icon');
        this.swPauseIcon = document.getElementById('sw-pause-icon');
        this.swLapBtn = document.getElementById('sw-lap');
        this.swResetBtn = document.getElementById('sw-reset');
        this.lapsList = document.getElementById('laps-list');

        // DOM Elements - Timer
        this.timerSetup = document.getElementById('timer-setup');
        this.timerRunning = document.getElementById('timer-running');
        this.timerDisplay = document.getElementById('timer-display');
        this.timerH = document.getElementById('timer-h');
        this.timerM = document.getElementById('timer-m');
        this.timerS = document.getElementById('timer-s');
        this.timerStartBtn = document.getElementById('timer-start');
        this.timerPauseResumeBtn = document.getElementById('timer-pause-resume');
        this.timerPlayIcon = document.getElementById('timer-play-icon');
        this.timerPauseIcon = document.getElementById('timer-pause-icon');
        this.timerCancelBtn = document.getElementById('timer-cancel');
        this.timerSound = document.getElementById('timer-sound');

        this.init();
    }

    init() {
        // Setup Tab Navigation
        this.tabBtns.forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });

        // Initialize Clock
        this.updateClock();
        setInterval(() => this.updateClock(), 1000);

        // Setup Stopwatch Listeners
        this.swStartPauseBtn.addEventListener('click', () => this.toggleStopwatch());
        this.swLapBtn.addEventListener('click', () => this.recordLap());
        this.swResetBtn.addEventListener('click', () => this.resetStopwatch());

        // Setup Timer Listeners
        this.timerStartBtn.addEventListener('click', () => this.startTimer());
        this.timerPauseResumeBtn.addEventListener('click', () => this.toggleTimer());
        this.timerCancelBtn.addEventListener('click', () => this.cancelTimer());

        // Prevent invalid input in timer
        [this.timerH, this.timerM, this.timerS].forEach(input => {
            input.addEventListener('change', (e) => {
                let val = parseInt(e.target.value);
                if (val < 0) e.target.value = "00";
                if (e.target.id !== 'timer-h' && val > 59) e.target.value = "59";
                if (e.target.value.length < 2) e.target.value = e.target.value.padStart(2, '0');
            });
        });
    }

    /* ===== Tab Switching ===== */
    switchTab(tabId) {
        this.activeTab = tabId;
        this.tabBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tabId));
        this.tabPanels.forEach(panel => panel.classList.toggle('active', panel.id === tabId));
    }

    /* ===== Clock Logic ===== */
    updateClock() {
        const now = new Date();

        // Update Time
        const h = String(now.getHours()).padStart(2, '0');
        const m = String(now.getMinutes()).padStart(2, '0');
        const s = String(now.getSeconds()).padStart(2, '0');
        this.clockTime.textContent = `${h}:${m}:${s}`;

        // Update Date
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        let dateStr = now.toLocaleDateString('pt-BR', options);
        // Capitalize first letter
        this.clockDate.textContent = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
    }

    /* ===== Stopwatch Logic ===== */
    toggleStopwatch() {
        if (this.swIsRunning) {
            this.pauseStopwatch();
        } else {
            this.startStopwatch();
        }
    }

    startStopwatch() {
        this.swIsRunning = true;
        this.swStartTime = Date.now() - this.swElapsedTime;
        this.swInterval = setInterval(() => {
            this.swElapsedTime = Date.now() - this.swStartTime;
            this.updateStopwatchDisplay();
        }, 10);

        this.swPlayIcon.classList.add('hidden');
        this.swPauseIcon.classList.remove('hidden');
        this.swLapBtn.disabled = false;
    }

    pauseStopwatch() {
        this.swIsRunning = false;
        clearInterval(this.swInterval);
        this.swPlayIcon.classList.remove('hidden');
        this.swPauseIcon.classList.add('hidden');
    }

    resetStopwatch() {
        this.pauseStopwatch();
        this.swElapsedTime = 0;
        this.laps = [];
        this.updateStopwatchDisplay();
        this.lapsList.innerHTML = '';
        this.swLapBtn.disabled = true;
    }

    recordLap() {
        const time = this.formatTime(this.swElapsedTime, true);
        this.laps.unshift(time);

        const lapItem = document.createElement('li');
        lapItem.className = 'lap-item';
        lapItem.innerHTML = `
            <span>Volta ${this.laps.length}</span>
            <span>${time}</span>
        `;
        this.lapsList.prepend(lapItem);
    }

    updateStopwatchDisplay() {
        this.stopwatchTime.textContent = this.formatTime(this.swElapsedTime, true);
    }

    /* ===== Timer Logic ===== */
    startTimer() {
        const h = parseInt(this.timerH.value) || 0;
        const m = parseInt(this.timerM.value) || 0;
        const s = parseInt(this.timerS.value) || 0;

        this.timerSecondsLeft = (h * 3600) + (m * 60) + s;

        if (this.timerSecondsLeft <= 0) return;

        this.timerIsRunning = true;
        this.timerIsPaused = false;
        this.timerSetup.classList.add('hidden');
        this.timerRunning.classList.remove('hidden');
        document.getElementById('timer').classList.remove('timer-alert');

        this.runTimer();
    }

    runTimer() {
        this.updateTimerDisplay();

        this.timerInterval = setInterval(() => {
            this.timerSecondsLeft--;
            this.updateTimerDisplay();

            if (this.timerSecondsLeft <= 0) {
                this.timerFinished();
            }
        }, 1000);

        this.timerPlayIcon.classList.add('hidden');
        this.timerPauseIcon.classList.remove('hidden');
    }

    toggleTimer() {
        if (this.timerIsPaused) {
            this.timerIsPaused = false;
            this.runTimer();
        } else {
            this.timerIsPaused = true;
            clearInterval(this.timerInterval);
            this.timerPlayIcon.classList.remove('hidden');
            this.timerPauseIcon.classList.add('hidden');
        }
    }

    cancelTimer() {
        this.timerIsRunning = false;
        clearInterval(this.timerInterval);
        this.timerSetup.classList.remove('hidden');
        this.timerRunning.classList.add('hidden');
        this.timerSound.pause();
        this.timerSound.currentTime = 0;
    }

    timerFinished() {
        clearInterval(this.timerInterval);
        this.timerIsRunning = false;
        document.getElementById('timer').classList.add('timer-alert');
        this.timerSound.play();

        // Change pause to a "Stop Alert" feel
        this.timerPauseResumeBtn.classList.add('hidden');
    }

    updateTimerDisplay() {
        const h = Math.floor(this.timerSecondsLeft / 3600);
        const m = Math.floor((this.timerSecondsLeft % 3600) / 60);
        const s = this.timerSecondsLeft % 60;

        this.timerDisplay.textContent =
            `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    /* ===== Helper Functions ===== */
    formatTime(ms, includeMs = false) {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const milliseconds = Math.floor((ms % 1000) / 10);

        let parts = [
            String(minutes).padStart(2, '0'),
            String(seconds).padStart(2, '0')
        ];

        let timeStr = parts.join(':');
        if (includeMs) {
            timeStr += '.' + String(milliseconds).padStart(2, '0');
        }
        return timeStr;
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    new TimeTools();
    console.log('⏰ Time Tools initialized!');
});
