// Som do grito de Jericó (Js 6:20): a trombeta de chifre de carneiro (Js 6:4), o grito do
// povo e as muralhas caindo. Síntese própria, sem gravação de terceiros (sem crédito a dar).
// Uso: node scripts/som-jerico.mjs   → public/media/jerico-grito.m4a (precisa do afconvert do macOS).
import { execFileSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const SR = 44100
const DUR = 2.9
const N = Math.round(SR * DUR)
const OUT = new URL("../public/media/jerico-grito.m4a", import.meta.url).pathname

// Sorteio fixo: o arquivo sai igual toda vez.
let seed = 6206
const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296
const range = (a, b) => a + rnd() * (b - a)
const smooth = (a, b, t) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
/** Ruído lento e suave (−1 a 1), para o vibrato e a instabilidade da voz. */
function slow(rate) {
  const pts = Array.from({ length: Math.ceil(DUR * rate) + 3 }, () => rnd() * 2 - 1)
  return (t) => {
    const x = t * rate
    const i = Math.floor(x)
    const s = smooth(0, 1, x - i)
    return pts[i] * (1 - s) + pts[i + 1] * s
  }
}
/** Filtro biquad (RBJ). */
function biquad(type, f, q) {
  const w = (2 * Math.PI * f) / SR
  const a = Math.sin(w) / (2 * q)
  const c = Math.cos(w)
  let b0, b1, b2
  if (type === "lp") [b0, b1, b2] = [(1 - c) / 2, 1 - c, (1 - c) / 2]
  else if (type === "hp") [b0, b1, b2] = [(1 + c) / 2, -(1 + c), (1 + c) / 2]
  else [b0, b1, b2] = [a, 0, -a] // passa-faixa
  const a0 = 1 + a
  const k = [b0 / a0, b1 / a0, b2 / a0, (-2 * c) / a0, (1 - a) / a0]
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  return (x) => {
    const y = k[0] * x + k[1] * x1 + k[2] * x2 - k[3] * y1 - k[4] * y2
    x2 = x1; x1 = x; y2 = y1; y1 = y
    return y
  }
}
/** Ganho de um formante (ressonador de 2ª ordem), 1 em frequência zero. */
const formant = (f, F, B) => (F * F) / Math.sqrt((F * F - f * f) ** 2 + (B * f) ** 2)

// 1. A trombeta de chifre de carneiro: nota grave que salta para a aguda, áspera, com vibrato.
function shofar(out, start, len, gain) {
  const vib = slow(6.5)
  const drift = slow(1.5)
  const breath = biquad("bp", 1800, 0.8)
  const phases = Array.from({ length: 40 }, () => rnd() * Math.PI * 2)
  let ph = 0
  const i0 = Math.round(start * SR)
  for (let i = 0; i < len * SR; i++) {
    const t = i / SR
    let f = 233 * Math.pow(349 / 233, smooth(0.16, 0.24, t))
    f *= 1 - 0.05 * Math.exp(-t / 0.035) // o lábio "acha" a nota
    f *= 1 + 0.03 * smooth(len - 0.4, len, t) // sobe no fim do toque
    f *= 1 + 0.011 * vib(t) * smooth(0.25, 0.6, t) + 0.005 * drift(t)
    ph += (2 * Math.PI * f) / SR
    const a = smooth(0, 0.045, t) * (1 - smooth(len - 0.22, len, t)) * (0.8 + 0.2 * smooth(0.16, 0.3, t))
    const bright = 2.5 + 10 * a
    let s = 0
    for (let n = 1; n <= 40 && n * f < 9000; n++) {
      const hf = n * f
      const horn = 1 + 2 * Math.exp(-((hf - 1250) ** 2) / (2 * 420 ** 2)) + 0.9 * Math.exp(-((hf - 2800) ** 2) / (2 * 650 ** 2))
      s += Math.pow(n, -0.55) * Math.exp(-(n - 1) / bright) * horn * Math.sin(n * ph + phases[n - 1])
    }
    s = Math.tanh(0.55 * s * a) + 0.05 * a * breath(rnd() * 2 - 1)
    out[i0 + i] += gain * s
  }
}

// 2. O grito do povo: muitas vozes, cada uma com o seu tom, o seu começo e a sua vogal ("Ah", "Ê").
function crowd(out, voices, gain) {
  const aspA = biquad("bp", 1100, 1.2)
  const aspB = biquad("bp", 2600, 1.5)
  const envAll = new Float32Array(out.length)
  for (let v = 0; v < voices; v++) {
    const female = rnd() < 0.35
    const f0 = (female ? range(230, 330) : range(120, 200)) * 1.22 // gritando, a voz sobe
    const start = range(0.48, 0.66)
    const len = range(0.8, 1.15)
    const vowel = rnd() < 0.6 ? [800, 1250, 2600, 3400] : [620, 1750, 2550, 3450]
    const tract = (female ? 1.15 : 1) * range(0.93, 1.07)
    const F = vowel.map((x) => x * tract)
    const B = [110, 140, 200, 260]
    const jit = slow(range(18, 30))
    const shim = slow(range(8, 14))
    const amp = range(0.6, 1)
    const phases = Array.from({ length: 64 }, () => rnd() * Math.PI * 2)
    let ph = 0
    const i0 = Math.round(start * SR)
    for (let i = 0; i < len * SR && i0 + i < out.length; i++) {
      const t = i / SR
      let f = f0 * (0.86 + 0.14 * smooth(0, 0.12, t)) * (1 + 0.04 * smooth(0.12, 0.35, t)) * (1 - 0.14 * smooth(len - 0.3, len, t))
      f *= 1 + 0.018 * jit(t)
      ph += (2 * Math.PI * f) / SR
      const e = smooth(0, range(0.035, 0.07), t) * (1 - smooth(len - 0.25, len, t)) * (1 + 0.08 * shim(t))
      let s = 0
      for (let n = 1; n <= 64 && n * f < 5500; n++) {
        const hf = n * f
        s += Math.pow(n, -1) * formant(hf, F[0], B[0]) * formant(hf, F[1], B[1]) * formant(hf, F[2], B[2]) * formant(hf, F[3], B[3]) * Math.sin(n * ph + phases[n - 1])
      }
      out[i0 + i] += (gain * amp * e * s) / Math.sqrt(voices) / 6
      envAll[i0 + i] += (amp * e) / voices
    }
  }
  // O ar do grito (rouco), por cima de todas as vozes.
  for (let i = 0; i < out.length; i++) {
    const n = rnd() * 2 - 1
    out[i] += gain * 0.5 * envAll[i] * (aspA(n) + 0.6 * aspB(n))
  }
}

// 3. As muralhas caindo: um baque e o desmoronar das pedras.
function walls(out, start, gain) {
  const i0 = Math.round(start * SR)
  // O baque.
  for (let i = 0; i < 0.6 * SR; i++) {
    const t = i / SR
    out[i0 + i] += gain * 0.9 * Math.exp(-t / 0.22) * (Math.sin(2 * Math.PI * 52 * t) + 0.6 * Math.sin(2 * Math.PI * 78 * t + 1))
  }
  // O rumor por baixo.
  const lp = biquad("lp", 260, 0.7)
  for (let i = 0; i < (DUR - start) * SR && i0 + i < out.length; i++) {
    const t = i / SR
    const e = smooth(0, 0.08, t) * Math.exp(-t / 0.7)
    out[i0 + i] += gain * 2.2 * e * lp(rnd() * 2 - 1)
  }
  // As pedras: estalos curtos, muitos no começo e cada vez menos.
  for (let k = 0; k < 70; k++) {
    const at = start + 0.05 + Math.pow(rnd(), 1.8) * (DUR - start - 0.35)
    const decay = range(0.02, 0.09)
    const cut = range(500, 2200)
    const f = biquad("lp", cut, 0.9)
    const g = gain * range(0.25, 0.8) * Math.exp(-(at - start) / 0.9)
    const j0 = Math.round(at * SR)
    for (let i = 0; i < decay * 5 * SR && j0 + i < out.length; i++) out[j0 + i] += g * Math.exp(-i / SR / decay) * f(rnd() * 2 - 1)
  }
}

/** Um pouco de ambiente (reverberação curta, ao ar livre). */
function room(x, wet) {
  const combs = [0.0297, 0.0371, 0.0411, 0.0437].map((d) => ({ buf: new Float32Array(Math.round(d * SR)), i: 0, fb: 0.72 }))
  const aps = [0.005, 0.0017].map((d) => ({ buf: new Float32Array(Math.round(d * SR)), i: 0 }))
  const y = new Float32Array(x.length)
  for (let n = 0; n < x.length; n++) {
    let s = 0
    for (const c of combs) {
      const o = c.buf[c.i]
      c.buf[c.i] = x[n] + o * c.fb
      c.i = (c.i + 1) % c.buf.length
      s += o
    }
    s /= combs.length
    for (const a of aps) {
      const o = a.buf[a.i]
      const v = s + o * 0.5
      a.buf[a.i] = v
      a.i = (a.i + 1) % a.buf.length
      s = o - v * 0.5
    }
    y[n] = x[n] + wet * s
  }
  return y
}

const mix = new Float32Array(N)
shofar(mix, 0, 1.35, 0.55)
crowd(mix, 30, 1.25)
walls(mix, 1.2, 0.55)
let y = room(mix, 0.35)
const hp = biquad("hp", 70, 0.7)
y = y.map((v) => hp(v))
let peak = 0
for (const v of y) peak = Math.max(peak, Math.abs(v))
// Alto no alto-falante do celular: normaliza e limita com suavidade.
const drive = 1.6
const outBuf = Buffer.alloc(44 + N * 2)
for (let i = 0; i < N; i++) {
  const fade = Math.min(1, (N - i) / (0.06 * SR))
  const v = (Math.tanh((drive * y[i]) / peak) / Math.tanh(drive)) * 0.95 * fade
  outBuf.writeInt16LE(Math.round(v * 32767), 44 + i * 2)
}
outBuf.write("RIFF", 0)
outBuf.writeUInt32LE(36 + N * 2, 4)
outBuf.write("WAVEfmt ", 8)
outBuf.writeUInt32LE(16, 16)
outBuf.writeUInt16LE(1, 20)
outBuf.writeUInt16LE(1, 22)
outBuf.writeUInt32LE(SR, 24)
outBuf.writeUInt32LE(SR * 2, 28)
outBuf.writeUInt16LE(2, 32)
outBuf.writeUInt16LE(16, 34)
outBuf.write("data", 36)
outBuf.writeUInt32LE(N * 2, 40)

const dir = mkdtempSync(join(tmpdir(), "som-jerico-"))
const wav = join(dir, "jerico.wav")
writeFileSync(wav, outBuf)
if (process.argv.includes("--wav")) writeFileSync(process.argv[process.argv.indexOf("--wav") + 1], outBuf)
execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "128000", wav, OUT])
rmSync(dir, { recursive: true })
console.log(`ok: ${OUT}`)
