// Synthetic, game-style sound effects; no external audio assets.
export function createAudio() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return null;
  const ctx = new Audio();
  const master = ctx.createGain();
  master.gain.value = .5;
  master.connect(ctx.destination);
  return {
    resume() { return ctx.resume(); },
    mute(value) { master.gain.setTargetAtTime(value ? 0 : .5, ctx.currentTime, .02); },
    tick(urgent) {
      if (ctx.state !== 'running') return;
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = urgent ? 880 : 570;
      g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.13,t+.007); g.gain.exponentialRampToValueAtTime(.0001,t+.09);
      o.connect(g).connect(master); o.start(t); o.stop(t+.1);
    },
    boom() {
      if (ctx.state !== 'running') return;
      const t = ctx.currentTime;
      const mix = ctx.createDynamicsCompressor();
      mix.threshold.value = -8;
      mix.ratio.value = 8;
      mix.connect(master);

      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.4), ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const seconds = i / ctx.sampleRate;
        const envelope = Math.min(1, seconds / .002) * Math.exp(-1.6 * seconds);
        samples[i] = (Math.random() * 2 - 1) * envelope;
      }

      const noise = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const noiseGain = ctx.createGain();
      noise.buffer = buffer;
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(6800, t);
      filter.frequency.exponentialRampToValueAtTime(200, t + 1.35);
      noiseGain.gain.setValueAtTime(.92, t);
      noiseGain.gain.exponentialRampToValueAtTime(.001, t + 1.4);
      noise.connect(filter).connect(noiseGain).connect(mix);
      noise.onended = () => {
        noise.disconnect();
        filter.disconnect();
        noiseGain.disconnect();
        mix.disconnect();
      };
      noise.start(t);

      const bass = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bass.type = 'triangle';
      bass.frequency.setValueAtTime(135, t);
      bass.frequency.exponentialRampToValueAtTime(37, t + .65);
      bassGain.gain.setValueAtTime(.001, t);
      bassGain.gain.exponentialRampToValueAtTime(.72, t + .012);
      bassGain.gain.exponentialRampToValueAtTime(.001, t + .75);
      bass.connect(bassGain).connect(mix);
      bass.start(t);
      bass.stop(t + .8);
    },
    close() { return ctx.close(); }
  };
}
