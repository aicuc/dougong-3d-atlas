/**
 * Zero-Dependency Procedural Web Audio Synthesizer for GuanGou (观构) v1.2.0.
 * Synthesizes tactile aged-nanmu mortise-snap knocks ("咔哒 / 咚"), seismic ground rumble,
 * timber friction creaks, and completion bronze bell harmonics without external audio files.
 * Safe to import in Node.js (SSR / headless tests).
 */

export function createTimberAudio() {
  let ctx = null;
  let muted = false;
  let rumbleNodes = null;

  function ensureContext() {
    if (muted) return null;
    const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  /**
   * Crisp resonant hardwood mortise-and-tenon knock ("咔哒 / 咚").
   * @param {number} [pitchScale=1] 0.8 (heavy Ludou base) -> 1.35 (upper rafters)
   */
  function playMortiseSnap(pitchScale = 1) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;

    // 1. Hollow Nanmu Timber Body Resonance
    const bodyOsc = ac.createOscillator();
    const bodyGain = ac.createGain();
    bodyOsc.type = 'triangle';
    const baseFreq = 148 * pitchScale;
    bodyOsc.frequency.setValueAtTime(baseFreq * 1.45, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + 0.11);

    bodyGain.gain.setValueAtTime(0.34, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    bodyOsc.connect(bodyGain).connect(ac.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.15);

    // 2. Crisp Wooden Shoulder Click Transient
    const bufLen = Math.floor(ac.sampleRate * 0.035);
    const noiseBuf = ac.createBuffer(1, bufLen, ac.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.24));
    }
    const noiseSrc = ac.createBufferSource();
    noiseSrc.buffer = noiseBuf;

    const bandpass = ac.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(820 * pitchScale, now);
    bandpass.Q.setValueAtTime(3.2, now);

    const clickGain = ac.createGain();
    clickGain.gain.setValueAtTime(0.42, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    noiseSrc.connect(bandpass).connect(clickGain).connect(ac.destination);
    noiseSrc.start(now);
  }

  /**
   * Soft muted double-wood tap when clicking an out-of-order upper tier.
   */
  function playWrongOrderTap() {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    for (const offset of [0, 0.085]) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, now + offset);
      osc.frequency.exponentialRampToValueAtTime(78, now + offset + 0.06);
      gain.gain.setValueAtTime(0.18, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.065);
      osc.connect(gain).connect(ac.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.07);
    }
  }

  /**
   * Warm ancient bronze temple bell chord upon completing Snap-Build assembly.
   */
  function playCompletionBell() {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const partials = [
      [293.66, 0.22, 1.2],
      [440.0, 0.15, 0.95],
      [587.33, 0.11, 0.8],
      [880.0, 0.06, 0.6],
    ];
    for (const [freq, amp, dur] of partials) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(amp, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(gain).connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    }
  }

  /**
   * Continuous earthquake ground rumble + subtle timber friction creak (`0..8.5`).
   */
  function setSeismicRumble(magnitude = 0) {
    const mag = Math.max(0, Math.min(8.5, Number(magnitude) || 0));
    if (mag < 0.08 || muted) {
      if (rumbleNodes && ctx) {
        rumbleNodes.masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      }
      return;
    }

    const ac = ensureContext();
    if (!ac) return;

    if (!rumbleNodes) {
      // 2-second looping brownian/pinkish noise buffer for seismic earth rumble
      const len = ac.sampleRate * 2;
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const ch = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.04 * white) / 1.04;
        // Modulate slight rhythmic timber creak envelope
        const creak = 0.75 + 0.25 * Math.sin((i / ac.sampleRate) * Math.PI * 5.5);
        ch[i] = last * 3.2 * creak;
      }

      const src = ac.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const lowpass = ac.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 95;

      const masterGain = ac.createGain();
      masterGain.gain.value = 0.0001;

      src.connect(lowpass).connect(masterGain).connect(ac.destination);
      src.start();
      rumbleNodes = { src, lowpass, masterGain };
    }

    const norm = mag / 8.5;
    rumbleNodes.lowpass.frequency.setTargetAtTime(65 + norm * 140, ac.currentTime, 0.08);
    rumbleNodes.masterGain.gain.setTargetAtTime(0.04 + norm * 0.28, ac.currentTime, 0.08);
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (muted && rumbleNodes && ctx) {
      rumbleNodes.masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
    }
    return muted;
  }

  function destroy() {
    try {
      rumbleNodes?.src.stop();
      ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
    rumbleNodes = null;
    ctx = null;
  }

  return {
    playMortiseSnap,
    playWrongOrderTap,
    playCompletionBell,
    setSeismicRumble,
    setMuted,
    isMuted: () => muted,
    destroy,
  };
}
