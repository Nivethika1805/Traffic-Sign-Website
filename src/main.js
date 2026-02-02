/**
 * ADAS System Controller
 * Logic for real-time monitoring simulation
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const elements = {
    speedSlider: document.getElementById('speedSlider'),
    currentSpeed: document.getElementById('displayCurrentSpeed'),
    speedLimit: document.getElementById('displaySpeedLimit'),
    masterAlert: document.getElementById('masterAlertBanner'),
    alertText: document.getElementById('alertMessageText'),
    logs: document.getElementById('notificationLogs'),
    timestamp: document.getElementById('currentTimestamp'),
    drowsyIndicator: document.getElementById('drowsyIndicator'),
    drowsyLabel: document.getElementById('drowsyLabel'),
    drowsyPopup: document.getElementById('drowsyPopup'),
    signOverlay: document.getElementById('signOverlay'),
    // Buttons
    toggleDrowsyBtn: document.getElementById('toggleDrowsyBtn'),
    toggleSignBtn: document.getElementById('toggleSignBtn'),
    dismissDrowsyBtn: document.getElementById('dismissDrowsyBtn')
  };

  // State
  const state = {
    currentSpeed: 0,
    speedLimit: 40,
    isDrowsy: false,
    isSignDetected: false,
    audioContext: null,
    beepOscillator: null
  };

  // --- Audio System ---
  const triggerAudioAlert = (frequency = 880, duration = 200) => {
    if (!state.audioContext) {
      state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = state.audioContext.createOscillator();
    const gain = state.audioContext.createGain();

    osc.connect(gain);
    gain.connect(state.audioContext.destination);

    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.1, state.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, state.audioContext.currentTime + duration / 1000);

    osc.start();
    osc.stop(state.audioContext.currentTime + duration / 1000);
  };

  // --- Utility Functions ---
  const addLog = (message, type = 'normal') => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    const logEntry = document.createElement('div');
    logEntry.className = `log-entry ${type === 'danger' ? 'text-danger fw-bold' : type === 'success' ? 'text-success' : ''}`;
    logEntry.innerHTML = `<span class="text-secondary small">[${time}]</span> ${message}`;
    elements.logs.prepend(logEntry);
  };

  const updateClock = () => {
    const now = new Date();
    elements.timestamp.textContent = now.toLocaleTimeString('en-US', { hour12: false });
  };

  // --- Core Logic ---
  const checkSpeedSafety = () => {
    if (state.currentSpeed > state.speedLimit) {
      elements.masterAlert.classList.remove('d-none');
      elements.currentSpeed.classList.add('text-danger');
      triggerAudioAlert(440, 100);

      // Only log once per violation cycle
      if (!state.lastAlertWasSpeed) {
        addLog(`CRITICAL: Overspeeding detected! (${state.currentSpeed} > ${state.speedLimit})`, 'danger');
        state.lastAlertWasSpeed = true;
      }
    } else {
      elements.masterAlert.classList.add('d-none');
      elements.currentSpeed.classList.remove('text-danger');
      state.lastAlertWasSpeed = false;
    }
  };

  const setDrowsy = (isDrowsy) => {
    state.isDrowsy = isDrowsy;
    if (isDrowsy) {
      elements.drowsyIndicator.classList.remove('circle-active');
      elements.drowsyIndicator.classList.add('circle-danger');
      elements.drowsyLabel.textContent = 'DROWSY';
      elements.drowsyLabel.className = 'h5 fw-bold text-danger';
      elements.drowsyPopup.classList.remove('d-none');
      addLog("ALERT: Driver drowsiness detected! Pull over immediately.", "danger");
      // Heavy alert sound
      const alarmInterval = setInterval(() => {
        if (!state.isDrowsy) { clearInterval(alarmInterval); return; }
        triggerAudioAlert(1200, 300);
      }, 500);
    } else {
      elements.drowsyIndicator.classList.add('circle-active');
      elements.drowsyIndicator.classList.remove('circle-danger');
      elements.drowsyLabel.textContent = 'ALERT';
      elements.drowsyLabel.className = 'h5 fw-bold text-success';
      elements.drowsyPopup.classList.add('d-none');
      addLog("Driver status: VIGILANT. Monitoring resume.");
    }
  };

  // --- Event Listeners ---
  elements.speedSlider.addEventListener('input', (e) => {
    state.currentSpeed = parseInt(e.target.value);
    elements.currentSpeed.textContent = state.currentSpeed;
    checkSpeedSafety();
  });

  elements.toggleDrowsyBtn.addEventListener('click', () => {
    console.log("Simulating Drowsy state...");
    setDrowsy(true);
  });

  elements.dismissDrowsyBtn.addEventListener('click', () => {
    console.log("Dismissing alerts...");
    setDrowsy(false);
  });

  elements.toggleSignBtn.addEventListener('click', () => {
    console.log("Simulating sign detection...");
    const limits = [20, 30, 40, 50, 60, 80, 100];
    const newLimit = limits[Math.floor(Math.random() * limits.length)];
    state.speedLimit = newLimit;
    elements.speedLimit.textContent = newLimit;

    // Show overlay briefly
    elements.signOverlay.classList.remove('d-none');
    addLog(`INFO: New Speed Limit Sign recognized: ${newLimit} KM/H`, "success");
    checkSpeedSafety();

    setTimeout(() => {
      elements.signOverlay.classList.add('d-none');
    }, 3000);
  });

  // Initialize
  setInterval(updateClock, 1000);
  updateClock();
  addLog("System diagnostic complete. All sensors online.");
});
