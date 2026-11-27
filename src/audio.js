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
      const duration = 2.8;
      const mix = ctx.createDynamicsCompressor();
      mix.threshold.value = -6;
      mix.ratio.value = 12;
      mix.attack.value = .002;

      const saturation = ctx.createWaveShaper();
      saturation.curve = Float32Array.from({ length: 1025 }, (_, i) =>
        Math.tanh(2.2 * (i / 512 - 1))
      );
      saturation.oversample = '2x';
      mix.connect(saturation).connect(master);

      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const seconds = i / ctx.sampleRate;
        const attack = Math.min(1, seconds / .001);
        const crack = 1.4 * Math.exp(-seconds * 30);
        const rumble = .7 * Math.exp(-seconds * 1.5);
        const flutter = .75 + .25 * Math.cos(seconds * 2 * Math.PI * 12);
        samples[i] = (Math.random() * 2 - 1) * attack * (crack + rumble * flutter);
      }

      const noise = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const noiseGain = ctx.createGain();
      noise.buffer = buffer;
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(8500, t);
      filter.frequency.exponentialRampToValueAtTime(700, t + .24);
      filter.frequency.exponentialRampToValueAtTime(120, t + duration);
      noiseGain.gain.setValueAtTime(1, t);
      noiseGain.gain.setValueAtTime(1, t + 1.7);
      noiseGain.gain.exponentialRampToValueAtTime(.001, t + duration);
      noise.connect(filter).connect(noiseGain).connect(mix);
      noise.onended = () => {
        noise.disconnect();
        filter.disconnect();
        noiseGain.disconnect();
        mix.disconnect();
        saturation.disconnect();
      };
      noise.start(t);

      const bass = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bass.type = 'triangle';
      bass.frequency.setValueAtTime(150, t);
      bass.frequency.exponentialRampToValueAtTime(64, t + .24);
      bass.frequency.exponentialRampToValueAtTime(33, t + 1.55);
      bassGain.gain.setValueAtTime(.001, t);
      bassGain.gain.exponentialRampToValueAtTime(1.1, t + .015);
      bassGain.gain.exponentialRampToValueAtTime(.27, t + .33);
      bassGain.gain.exponentialRampToValueAtTime(.001, t + 1.65);
      bass.connect(bassGain).connect(mix);
      bass.onended = () => {
        bass.disconnect();
        bassGain.disconnect();
      };
      bass.start(t);
      bass.stop(t + 1.7);
    },
    close() { return ctx.close(); }
  };
}
