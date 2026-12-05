// =========================================================================
// Synthesized Broadcast Sound Effects
// Works for both Real-time Preview (AudioContext) & Fast Offline Export
// (OfflineAudioContext with exact scheduled timestamps).
// =========================================================================

function canScheduleAudio(audioCtx: BaseAudioContext, atTime?: number): boolean {
  if (typeof atTime === 'number') {
    return true;
  }
  return audioCtx.state === 'running';
}

export function playOptionPopSfx(
  audioCtx: BaseAudioContext,
  dest: AudioNode,
  atTime?: number,
) {
  if (!canScheduleAudio(audioCtx, atTime)) return;
  try {
    const now = typeof atTime === 'number' ? atTime : audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.065);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.1);
  } catch {
    // Ignore audio scheduling errors if context closed mid-stop
  }
}

export function playCountdownTickSfx(
  audioCtx: BaseAudioContext,
  dest: AudioNode,
  secondsLeft: number,
  atTime?: number,
) {
  if (!canScheduleAudio(audioCtx, atTime)) return;
  try {
    const now = typeof atTime === 'number' ? atTime : audioCtx.currentTime;
    const isUrgent = secondsLeft <= 2;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = isUrgent ? 'triangle' : 'sine';
    const freq = isUrgent ? 1040 : 760;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + 0.06);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(isUrgent ? 0.24 : 0.18, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.095);

    if (isUrgent) {
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1240, now + 0.16);
      gain2.gain.setValueAtTime(0.0001, now + 0.16);
      gain2.gain.linearRampToValueAtTime(0.13, now + 0.168);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);
      osc2.connect(gain2);
      gain2.connect(dest);
      osc2.start(now + 0.16);
      osc2.stop(now + 0.24);
    }
  } catch {
    // Ignore audio scheduling errors if context closed mid-stop
  }
}

export function playRevealChimeSfx(
  audioCtx: BaseAudioContext,
  dest: AudioNode,
  atTime?: number,
) {
  if (!canScheduleAudio(audioCtx, atTime)) return;
  try {
    const now = typeof atTime === 'number' ? atTime : audioCtx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.065;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.19, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.58);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 0.62);
    });
  } catch {
    // Ignore audio scheduling errors if context closed mid-stop
  }
}

export function playTransitionSwooshSfx(
  audioCtx: BaseAudioContext,
  dest: AudioNode,
  atTime?: number,
) {
  if (!canScheduleAudio(audioCtx, atTime)) return;
  try {
    const now = typeof atTime === 'number' ? atTime : audioCtx.currentTime;
    const duration = 0.24;
    const sampleRate = audioCtx.sampleRate;
    const buffer = audioCtx.createBuffer(
      1,
      Math.max(1, Math.floor(sampleRate * duration)),
      sampleRate,
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(380, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + duration);
    filter.Q.value = 1.8;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + duration * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  } catch {
    // Ignore audio scheduling errors if context closed mid-stop
  }
}
