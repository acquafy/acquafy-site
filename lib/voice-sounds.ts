// Efeitos sonoros da demonstração do Voice + AI, gerados na hora pelo navegador (Web Audio): nenhum arquivo para baixar.
// Cada função devolve um "parar", usado ao trocar de etapa, desligar o som ou sair da tela.
type Stop = () => void;

function tone(ctx: AudioContext, out: AudioNode, freq: number, at: number, dur: number, vol: number, to = freq) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(freq, at);
  if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, at + dur);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + Math.min(0.015, dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + dur + 0.02);
}

/** `step`: 0 = assistente ouvindo · 1 = pedido entendido · 2 = água caindo no copo (`secs` segundos) · 3 = confirmação. */
export function playStep(ctx: AudioContext, step: number, secs: number): Stop {
  const out = ctx.createGain(), t = ctx.currentTime + 0.05;
  out.gain.value = 0.9;
  out.connect(ctx.destination);
  if (step === 0) {
    tone(ctx, out, 587, t, 0.35, 0.14);
    tone(ctx, out, 880, t + 0.13, 0.55, 0.14);
  } else if (step === 1) {
    [784, 988, 1175, 1568].forEach((f, i) => tone(ctx, out, f, t + i * 0.09, 0.5, 0.08));
  } else if (step === 3) {
    [[659, 0], [988, 0.14], [1319, 0.14]].forEach(([f, d]) => tone(ctx, out, f, t + d, 1, 0.1));
  } else {
    // jato: ruído filtrado, que fica mais agudo conforme o copo enche
    const n = Math.floor(ctx.sampleRate * secs), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0, b = 0; i < n; i++) { b = b * 0.72 + (Math.random() * 2 - 1) * 0.28; d[i] = b; }
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), low = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf;
    band.type = "bandpass"; band.Q.value = 0.9;
    band.frequency.setValueAtTime(650, t); band.frequency.linearRampToValueAtTime(1500, t + secs);
    low.type = "lowpass"; low.frequency.value = 3800;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.18);
    g.gain.setValueAtTime(0.5, t + secs - 0.35); g.gain.linearRampToValueAtTime(0.0001, t + secs);
    src.connect(band).connect(low).connect(g).connect(out);
    src.start(t);
    // borbulhas: estalos curtos que sobem de tom
    for (let at = 0.15; at < secs - 0.3; at += 0.035 + Math.random() * 0.07) {
      const f = 420 + (at / secs) * 520 + Math.random() * 380;
      tone(ctx, out, f, t + at, 0.04 + Math.random() * 0.05, 0.02 + Math.random() * 0.045, f * 1.5);
    }
  }
  return () => {
    const now = ctx.currentTime;
    out.gain.cancelScheduledValues(now);
    out.gain.setValueAtTime(out.gain.value, now);
    out.gain.linearRampToValueAtTime(0, now + 0.12);
    setTimeout(() => out.disconnect(), 200);
  };
}
