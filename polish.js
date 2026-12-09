// Commercial Polish Module: Dark-Synth Background Music + Kill-Streak Combo Banner
(() => {
  let bgmCtx = null;
  let bgmTimer = null;
  let bgmStep = 0;
  let bgmPlaying = false;
  let muted = false;

  const BASS_NOTES = [55, 55, 65.41, 55, 49, 49, 61.74, 55]; // Moody A1-C2-G1-B1 dark synth

  function startBgm() {
    if (bgmPlaying) return;
    bgmPlaying = true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!bgmCtx) bgmCtx = new AC();
      if (bgmCtx.state === 'suspended') bgmCtx.resume();
    } catch (_) { return; }

    bgmTimer = setInterval(() => {
      if (muted || document.hidden) return;
      const startScreen = document.getElementById('start-screen');
      if (startScreen && !startScreen.classList.contains('hidden')) return;
      try {
        if (!bgmCtx) return;
        if (bgmCtx.state === 'suspended') bgmCtx.resume();
        const now = bgmCtx.currentTime;
        const freq = BASS_NOTES[bgmStep % BASS_NOTES.length];
        bgmStep++;

        // Deep synth bass pulse
        const osc = bgmCtx.createOscillator();
        const filt = bgmCtx.createBiquadFilter();
        const gain = bgmCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(280, now);
        filt.frequency.exponentialRampToValueAtTime(110, now + 0.24);
        gain.gain.setValueAtTime(0.032, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(filt).connect(gain).connect(bgmCtx.destination);
        osc.start(now);
        osc.stop(now + 0.26);

        // Subtle hi-hat tick on offbeats
        if (bgmStep % 2 === 0) {
          const hat = bgmCtx.createOscillator();
          const hg = bgmCtx.createGain();
          hat.type = 'square';
          hat.frequency.setValueAtTime(1400, now);
          hg.gain.setValueAtTime(0.006, now);
          hg.gain.exponentialRampToValueAtTime(0.0005, now + 0.04);
          hat.connect(hg).connect(bgmCtx.destination);
          hat.start(now);
          hat.stop(now + 0.045);
        }
      } catch (_) {}
    }, 280);
  }

  // Sync with existing mute button & start button
  window.addEventListener('DOMContentLoaded', () => {
    const btnStart = document.getElementById('btn-start-game');
    if (btnStart) btnStart.addEventListener('click', startBgm);

    const btnSound = document.getElementById('btn-sound') || document.getElementById('btn-mute');
    if (btnSound) {
      btnSound.addEventListener('click', () => {
        setTimeout(() => {
          muted = btnSound.textContent.includes('🔇') || btnSound.classList.contains('muted');
        }, 20);
      });
    }

    // Kill-Streak Combo Banner overlay
    const arena = document.querySelector('.arena-section');
    if (arena) {
      const comboEl = document.createElement('div');
      comboEl.id = 'combo-banner';
      comboEl.style.cssText = 'position:absolute;top:62px;right:16px;padding:6px 14px;border-radius:999px;background:rgba(15,23,42,0.85);border:1px solid #f59e0b;color:#fde047;font-weight:900;font-size:13px;letter-spacing:0.6px;pointer-events:none;opacity:0;transition:opacity 0.2s ease, transform 0.15s ease;z-index:8;box-shadow:0 0 14px rgba(245,158,11,0.35);';
      arena.appendChild(comboEl);

      let lastKills = 0, streak = 0, streakT = null;
      const hudKills = document.getElementById('hud-kills');
      if (hudKills) {
        setInterval(() => {
          const cur = parseInt((hudKills.textContent || '0').replace(/\D/g, ''), 10) || 0;
          if (cur > lastKills) {
            streak += (cur - lastKills);
            lastKills = cur;
            if (streak >= 5) {
              const label = streak >= 25 ? '🔥 UNSTOPPABLE' : streak >= 15 ? '⚡ RAMPAGE' : '☠️ STREAK';
              comboEl.textContent = `${label} ${streak}x`;
              comboEl.style.opacity = '1';
              comboEl.style.transform = 'scale(1.08)';
              setTimeout(() => { comboEl.style.transform = 'scale(1)'; }, 120);
            }
            clearTimeout(streakT);
            streakT = setTimeout(() => { streak = 0; comboEl.style.opacity = '0'; }, 4200);
          } else if (cur < lastKills) {
            lastKills = cur; streak = 0; comboEl.style.opacity = '0';
          }
        }, 250);
      }
    }
  });
})();
