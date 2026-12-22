"use strict";

// 효과음 — 음원 파일 없이 Web Audio로 합성한다.
function createSfx(ctx) {
  const master = ctx.createDynamicsCompressor();
  master.threshold.value = -14;
  master.ratio.value = 8;
  const volume = ctx.createGain();
  volume.gain.value = 0.68;
  master.connect(volume).connect(ctx.destination);

  const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const samples = noiseBuffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  // stop()으로 한 번에 끌 수 있도록 모든 소리는 bus를 거친다
  let bus;
  const newBus = () => { bus = ctx.createGain(); bus.connect(master); };
  newBus();

  const note = (n) => 440 * Math.pow(2, (n - 69) / 12);  // MIDI 번호 → Hz

  function envelope(t, attack, dur, vol) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(bus);
    return g;
  }

  function osc(type, freq, t, dur, out, endFreq = freq) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    o.connect(out);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function noise(filter, freq, t, dur, vol, { attack = 0.004, endFreq = freq, q = 0.8 } = {}) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = filter;
    f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    f.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    src.connect(f).connect(envelope(t, attack, dur, vol));
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.05);
  }

  function bell(n, t, vol = 0.25, dur = 1.1) {
    osc("sine", note(n), t, dur, envelope(t, 0.004, dur, vol));
    osc("sine", note(n) * 2.76, t, dur * 0.35, envelope(t, 0.003, dur * 0.35, vol * 0.35));
  }

  function brass(notes, t, dur, vol = 0.16) {
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(700, t);
    f.frequency.exponentialRampToValueAtTime(3400, t + 0.07);
    f.frequency.exponentialRampToValueAtTime(1300, t + dur);
    f.connect(envelope(t, 0.025, dur, vol));
    for (const n of notes) {
      osc("sawtooth", note(n) * 0.997, t, dur, f);
      osc("sawtooth", note(n) * 1.003, t, dur, f);
    }
  }

  const major = (root) => [root - 12, root, root + 4, root + 7, root + 12];
  const cymbal = (t, dur = 1.8) => noise("highpass", 5500, t, dur, 0.22);
  const kick = (t) => osc("sine", 150, t, 0.35, envelope(t, 0.004, 0.35, 0.7), 45);

  return {
    pick() {
      const t = ctx.currentTime;
      osc("triangle", 520, t, 0.09, envelope(t, 0.003, 0.09, 0.3), 780);
      noise("bandpass", 500, t, 0.6, 0.9, { attack: 0.3, endFreq: 2600 });
      noise("bandpass", 900, t + 0.6, 0.09, 1.4);
    },

    // 종이가 뜯기는 '지직' 한 알갱이. 손가락이 움직인 거리만큼 반복 호출된다
    tear() {
      const t = ctx.currentTime;
      noise("bandpass", 1600 + Math.random() * 3600, t, 0.04 + Math.random() * 0.06, 1.6 + Math.random() * 1.8, { q: 1.4 });
    },

    // 완전히 뜯긴 순간. 상위 등급은 결과 화면까지 북 연타로 긴장감을 준다
    open(level) {
      const t = ctx.currentTime;
      noise("bandpass", 2200, t, 0.24, 2, { endFreq: 5200 });
      if (level < 4) return;
      for (let i = 0; i < 24; i++) {
        noise("bandpass", 260, t + 0.2 + i * 0.045, 0.08, 0.5 + i * 0.07, { q: 0.6 });
      }
      noise("bandpass", 400, t + 0.2, 1.1, 0.7, { attack: 1, endFreq: 5000 });
    },

    result(level, isLast) {
      const t = ctx.currentTime + 0.02;
      const sparkle = (notes, at, step) => notes.forEach((n, i) => bell(n, at + i * step, 0.13, 0.9));
      if (level === 1) { bell(79, t); bell(84, t + 0.13); }
      if (level === 2) [76, 79, 84].forEach((n, i) => bell(n, t + i * 0.12));
      if (level === 3) {
        [72, 76, 79, 84].forEach((n, i) => bell(n, t + i * 0.1));
        sparkle([88, 91, 96], t + 0.45, 0.07);
        cymbal(t + 0.4, 1);
      }
      if (level === 4) {
        kick(t); cymbal(t);
        brass(major(67), t, 0.22);
        brass(major(72), t + 0.24, 1.5);
        sparkle([84, 88, 91, 96, 100], t + 0.4, 0.08);
      }
      if (level >= 5) {
        const key = isLast ? 74 : 72;  // 라스트원상은 한 음 높게
        kick(t); cymbal(t);
        [0, 0.15, 0.3].forEach((d) => brass(major(key), t + d, 0.14));
        brass(major(key - 4), t + 0.48, 0.42);
        brass(major(key - 2), t + 0.9, 0.42);
        brass(major(key), t + 1.34, 2.4);
        kick(t + 1.34); cymbal(t + 1.34, 2.6);
        sparkle([12, 16, 19, 24, 28, 31, 28, 31, 36].map((n) => key + n - 12), t + 1.5, 0.09);
      }
    },

    firework() {
      const t = ctx.currentTime;
      osc("sine", 190, t, 0.3, envelope(t, 0.003, 0.3, 0.5), 50);
      noise("lowpass", 2600, t, 0.4, 0.6, { endFreq: 300 });
      for (let i = 0; i < 6; i++) noise("highpass", 4500, t + 0.1 + Math.random() * 0.4, 0.03, 0.3);
    },

    // 결과를 닫으면 남은 팡파르를 자연스럽게 줄인다
    stop() {
      bus.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
      newBus();
    },
  };
}
