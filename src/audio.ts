import { ref } from 'vue'
const bgm = new Audio('/audio/background.mp3')
bgm.loop = true
bgm.volume = 0
bgm.preload = 'auto'   // start downloading the music while Ale is still on the Gate screen
bgm.load()
export const bgmOn = ref(false)
let raf = 0
function fade(to: number, done?: () => void) {
  cancelAnimationFrame(raf)
  const from = bgm.volume, t0 = performance.now()
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / 450)
    bgm.volume = from + (to - from) * p
    if (p < 1) raf = requestAnimationFrame(step); else done?.()
  }
  raf = requestAnimationFrame(step)
}
export function sfx(vol = 0.5) {
  const a = new Audio('/audio/select.mp3'); a.volume = vol; a.play().catch(() => {})
}
/** plays any file from public/audio once (new Audio each time, so taps can overlap) */
export function playSound(src: string, vol = 0.8) {
  const a = new Audio(src); a.volume = vol; a.play().catch(() => {})
}
export function bgmPlay() {
  bgmOn.value = true   // show ON right away (the file may still be loading on a slow connection)
  bgm.play().then(() => fade(0.4)).catch(() => { bgmOn.value = false })
}
export function bgmPause() { bgmOn.value = false; fade(0, () => bgm.pause()) }
export const bgmToggle = () => (bgmOn.value ? bgmPause() : bgmPlay())

/* ---------- kiss sound (synthesized with WebAudio: no file needed) ---------- */
let actx: AudioContext | null = null
function ac() {
  const C = window.AudioContext || (window as any).webkitAudioContext
  if (!C) return null
  actx ??= new C()
  if (actx.state === 'suspended') actx.resume()
  return actx
}
function noise(c: AudioContext, sec: number) {
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * sec), c.sampleRate), d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const s = c.createBufferSource(); s.buffer = b; return s
}
function smooch(c: AudioContext, at: number, vol: number) {
  const t = c.currentTime + at
  // soft suction: band-passed noise that rises
  const n = noise(c, 0.25), bp = c.createBiquadFilter(), g = c.createGain()
  bp.type = 'bandpass'; bp.Q.value = 2.5
  bp.frequency.setValueAtTime(700, t); bp.frequency.exponentialRampToValueAtTime(2600, t + 0.11)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * 0.9, t + 0.07); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13)
  n.connect(bp); bp.connect(g); g.connect(c.destination); n.start(t); n.stop(t + 0.2)
  // wet "pop": quick falling tone
  const o = c.createOscillator(), og = c.createGain()
  o.type = 'sine'; o.frequency.setValueAtTime(950, t + 0.11); o.frequency.exponentialRampToValueAtTime(260, t + 0.2)
  og.gain.setValueAtTime(0.0001, t + 0.105); og.gain.exponentialRampToValueAtTime(vol * 1.1, t + 0.115); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.23)
  o.connect(og); og.connect(c.destination); o.start(t + 0.1); o.stop(t + 0.25)
  // tiny lip click
  const k = noise(c, 0.03), hp = c.createBiquadFilter(), kg = c.createGain()
  hp.type = 'highpass'; hp.frequency.value = 2500
  kg.gain.setValueAtTime(vol * 0.5, t + 0.11); kg.gain.exponentialRampToValueAtTime(0.0001, t + 0.14)
  k.connect(hp); hp.connect(kg); kg.connect(c.destination); k.start(t + 0.11); k.stop(t + 0.15)
}
/** "muah" ... "mwa": the first when the two portraits meet, a softer one afterwards. Call it inside a tap/click. */
export function kissSfx() {
  const c = ac(); if (!c) return
  smooch(c, 0.6, 0.55); smooch(c, 1.35, 0.38)
}

/** starts downloading videos in the background (so the song starts fast when Ale opens Music) */
const warm: HTMLVideoElement[] = []
export function warmVideos(srcs: string[]) {
  // let the Persona music finish downloading first, so they don't fight for the connection
  if (bgm.readyState < 4) {
    const t = window.setTimeout(() => warmNow(srcs), 8000)
    bgm.addEventListener('canplaythrough', () => { clearTimeout(t); warmNow(srcs) }, { once: true })
    return
  }
  warmNow(srcs)
}
function warmNow(srcs: string[]) {
  for (const src of srcs) {
    if (!src || warm.some((v) => v.dataset.s === src)) continue
    const v = document.createElement('video')
    v.preload = 'auto'; v.muted = true; v.dataset.s = src; v.src = src
    warm.push(v)
  }
}