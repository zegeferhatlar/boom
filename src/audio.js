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
      const t = ctx.currentTime, b = ctx.createBuffer(1,Math.floor(ctx.sampleRate*1.1),ctx.sampleRate), d=b.getChannelData(0);
      for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.exp(-5*i/d.length);
      const n=ctx.createBufferSource(), f=ctx.createBiquadFilter(), g=ctx.createGain();
      n.buffer=b; f.type='lowpass'; f.frequency.setValueAtTime(2200,t); f.frequency.exponentialRampToValueAtTime(160,t+1);
      g.gain.setValueAtTime(.32,t); g.gain.exponentialRampToValueAtTime(.001,t+1.1); n.connect(f).connect(g).connect(master); n.start(t);
      const o=ctx.createOscillator(), og=ctx.createGain(); o.frequency.setValueAtTime(95,t); o.frequency.exponentialRampToValueAtTime(35,t+.55); og.gain.setValueAtTime(.25,t); og.gain.exponentialRampToValueAtTime(.001,t+.65); o.connect(og).connect(master); o.start(t); o.stop(t+.7);
    },
    close() { return ctx.close(); }
  };
}
