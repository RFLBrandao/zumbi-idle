// Commercial Audio & Polish Engine: Multi-Layer Dark-Synth BGM + Studio-Grade Procedural SFX + Kill-Streak Banner
(() => {
  let ctx = null;
  let noiseBuf = null;
  let bgmTimer = null;
  let bgmStep = 0;
  let bgmPlaying = false;
  let muted = false;

  function ensureAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) {
        ctx = new AC();
        // Pre-generate 1s white noise buffer for realistic gunshots, snares & explosions
        const len = ctx.sampleRate;
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (_) { return null; }
  }

  // Studio-grade layered SFX
  function playKick(now, vol = 0.14) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g).connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.17);
  }

  function playSnare(now, vol = 0.055) {
    if (!noiseBuf) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(1600, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    src.connect(filt).connect(g).connect(ctx.destination);
    src.start(now); src.stop(now + 0.13);
  }

  function playHiHat(now, vol = 0.018) {
    if (!noiseBuf) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'highpass';
    filt.frequency.setValueAtTime(6500, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.04);
    src.connect(filt).connect(g).connect(ctx.destination);
    src.start(now); src.stop(now + 0.045);
  }

  function playKillCrunch() {
    if (muted || !ensureAudio()) return;
    const now = ctx.currentTime;
    // Sub thump + wet crunch
    playKick(now, 0.07);
    if (noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(900, now);
      filt.frequency.exponentialRampToValueAtTime(180, now + 0.09);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.055, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      src.connect(filt).connect(g).connect(ctx.destination);
      src.start(now); src.stop(now + 0.1);
    }
  }

  function playStreakChime(level) {
    if (muted || !ensureAudio()) return;
    const now = ctx.currentTime;
    const notes = level >= 15 ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      g.gain.setValueAtTime(0.05, now + idx * 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.18);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.19);
    });
  }

  // Rich 16-step Dark-Synthwave Combat Loop (Kick + Snare + Hat + Driving Bass + Eerie Arp)
  const BASS_SEQ = [55, 55, 55, 65.41, 49, 49, 49, 61.74, 43.65, 43.65, 49, 55, 65.41, 61.74, 55, 49];
  const ARP_SEQ  = [220, 0, 261.63, 0, 329.63, 0, 261.63, 0, 196, 0, 246.94, 0, 293.66, 0, 246.94, 0];

  function startBgm() {
    if (bgmPlaying) return;
    if (!ensureAudio()) return;
    bgmPlaying = true;

    bgmTimer = setInterval(() => {
      if (muted || document.hidden) return;
      if (!ensureAudio()) return;

      const startScreen = document.getElementById('start-screen');
      const onMenu = startScreen && !startScreen.classList.contains('hidden');

      const now = ctx.currentTime;
      const step = bgmStep % 16;
      bgmStep++;

      if (onMenu) {
        // Atmospheric mellow dark-synth title theme (soft bass + eerie arp, no heavy drums)
        if (step % 4 === 0) {
          const bOsc = ctx.createOscillator(), bFilt = ctx.createBiquadFilter(), bGain = ctx.createGain();
          bOsc.type = 'sawtooth';
          bOsc.frequency.setValueAtTime(BASS_SEQ[step], now);
          bFilt.type = 'lowpass'; bFilt.frequency.setValueAtTime(190, now);
          bGain.gain.setValueAtTime(0.024, now);
          bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
          bOsc.connect(bFilt).connect(bGain).connect(ctx.destination);
          bOsc.start(now); bOsc.stop(now + 0.58);
        }
        const aFreq = ARP_SEQ[step];
        if (aFreq > 0) {
          const aOsc = ctx.createOscillator(), aGain = ctx.createGain();
          aOsc.type = 'triangle';
          aOsc.frequency.setValueAtTime(aFreq, now);
          aGain.gain.setValueAtTime(0.016, now);
          aGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.24);
          aOsc.connect(aGain).connect(ctx.destination);
          aOsc.start(now); aOsc.stop(now + 0.25);
        }
        return;
      }

      // Drums: 4-on-the-floor kick + snare on 4 & 12 + crisp offbeat hi-hats
      if (step % 4 === 0) playKick(now, 0.11);
      if (step === 4 || step === 12) playSnare(now, 0.048);
      if (step % 2 === 1) playHiHat(now, 0.015);

      // Driving filtered sawtooth bass
      const bFreq = BASS_SEQ[step];
      const bOsc = ctx.createOscillator();
      const bFilt = ctx.createBiquadFilter();
      const bGain = ctx.createGain();
      bOsc.type = 'sawtooth';
      bOsc.frequency.setValueAtTime(bFreq, now);
      bFilt.type = 'lowpass';
      bFilt.frequency.setValueAtTime(340, now);
      bFilt.frequency.exponentialRampToValueAtTime(115, now + 0.16);
      bGain.gain.setValueAtTime(0.036, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      bOsc.connect(bFilt).connect(bGain).connect(ctx.destination);
      bOsc.start(now); bOsc.stop(now + 0.18);

      // Eerie synthwave arpeggio
      const aFreq = ARP_SEQ[step];
      if (aFreq > 0) {
        const aOsc = ctx.createOscillator();
        const aGain = ctx.createGain();
        aOsc.type = 'triangle';
        aOsc.frequency.setValueAtTime(aFreq, now);
        aGain.gain.setValueAtTime(0.014, now);
        aGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.15);
        aOsc.connect(aGain).connect(ctx.destination);
        aOsc.start(now); aOsc.stop(now + 0.16);
      }
    }, 175); // ~171 BPM energetic survival tempo
  }

  window.addEventListener('DOMContentLoaded', () => {
    // Try starting title music immediately, and unlock on first pointer/key gesture
    startBgm();
    const unlock = () => { startBgm(); ensureAudio(); };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });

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

    // Kill-Streak Combo Banner + Crunch SFX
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
            const gained = cur - lastKills;
            streak += gained;
            lastKills = cur;
            playKillCrunch();
            if (streak === 10 || streak === 25) playStreakChime(streak);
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
        }, 220);
      }
    }
  });
})();
