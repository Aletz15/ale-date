<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { config } from '../config'
import { bgmOn, bgmPause, bgmPlay } from '../audio'

const emit = defineEmits<{ back: [] }>()
const songs = config.songs
const cur = ref(0)
const time = ref(0)
const dur = ref(songs[0].dur)
const playing = ref(false)
const vol = ref(0.8)
const vidOk = ref(true)
const repeat = ref(true)
const shuffle = ref(false)
const liked = ref(false)
const muted = ref(false)
const seeking = ref(false)
const buffering = ref(false)   // video is waiting for data
const vid = ref<HTMLVideoElement | null>(null)
const tv = ref<HTMLElement | null>(null)
const song = computed(() => songs[cur.value])
const hasVideo = computed(() => !!song.value.video && vidOk.value)
const pct = computed(() => Math.min(100, (time.value / dur.value) * 100))
const fmt = (s: number) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')
let m: HTMLMediaElement | null = null
let timer: number | undefined
let last = 0
let wasOn = false

function bind(el: HTMLMediaElement) {
  m = el
  el.volume = vol.value; el.muted = muted.value
  el.onloadedmetadata = () => { if (isFinite(el.duration)) dur.value = el.duration }
  el.onended = () => ended()
}
function load(i: number) {
  cur.value = (i + songs.length) % songs.length
  time.value = 0; dur.value = song.value.dur; vidOk.value = true
  if (m) { m.pause(); m.onended = null; m.onloadedmetadata = null; m = null }
  const s = song.value, v = vid.value
  if (v) { v.pause(); v.onerror = null; v.removeAttribute('src'); v.load() }
  if (s.video && v) { v.onerror = () => { vidOk.value = false; m = null }; v.src = s.video; bind(v); v.onwaiting = () => (buffering.value = true); v.onplaying = v.oncanplay = () => (buffering.value = false) }
  else if (s.src) bind(new Audio(s.src))
}
function ended() {
  if (songs.length === 1 && !repeat.value) { pause(); time.value = 0; if (m) m.currentTime = 0; return }
  go(shuffle.value && songs.length > 1 ? Math.floor(Math.random() * songs.length) : cur.value + 1, true)
}
function tick() {
  const now = performance.now(), dt = Math.min(0.25, (now - last) / 1000); last = now
  if (m) time.value = m.currentTime
  else { time.value += dt; if (time.value >= dur.value) ended() }
}
watch(vol, (v) => { if (m) m.volume = v; if (v > 0) muted.value = false })
function mute() { muted.value = !muted.value; if (m) m.muted = muted.value }
function play() {
  if (bgmOn.value) { wasOn = true; bgmPause() }
  playing.value = true
  if (m && m.readyState < 3) buffering.value = true
  m?.play().catch(() => {})
  clearInterval(timer); last = performance.now(); timer = window.setInterval(tick, 80)
}
function pause() { playing.value = false; buffering.value = false; m?.pause(); clearInterval(timer) }
const toggle = () => (playing.value ? pause() : play())
function go(i: number, auto = false) { const was = playing.value || auto; load(i); if (was) play() }
function seekTo(e: PointerEvent, el: HTMLElement) {
  const r = el.getBoundingClientRect()
  const t = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * dur.value
  if (m) m.currentTime = t
  time.value = t
}
function seekDown(e: PointerEvent) { const el = e.currentTarget as HTMLElement; el.setPointerCapture(e.pointerId); seeking.value = true; seekTo(e, el) }
function seekMove(e: PointerEvent) { if (seeking.value) seekTo(e, e.currentTarget as HTMLElement) }
function seekUp() { seeking.value = false }
function fullscreen() {
  const v = vid.value as any
  if (v && hasVideo.value && v.webkitEnterFullscreen && !tv.value?.requestFullscreen) v.webkitEnterFullscreen() // iPhone
  else tv.value?.requestFullscreen?.() ?? v?.webkitEnterFullscreen?.()
}
function onKey(e: KeyboardEvent) { if (e.code === 'Space') { e.preventDefault(); toggle() } if (e.key === 'Escape' && !document.fullscreenElement) emit('back') }
onMounted(() => { load(0); window.addEventListener('keydown', onKey) })
onUnmounted(() => { clearInterval(timer); m?.pause(); vid.value?.pause(); window.removeEventListener('keydown', onKey); if (wasOn) bgmPlay() })
</script>

<template>
  <div class="scene music" :class="{ playing }">
    <button class="back" @click="emit('back')">Back</button>
    <!-- vinyl records with the album cover, spinning at both sides of the screen (they spin faster while the song plays) -->
    <div v-for="side in ['l', 'r']" :key="side" class="disc" :class="side" aria-hidden="true">
      <div class="spin"><div class="vinyl"><img src="/img/cover.webp" alt=""></div></div>
    </div>
    <div class="wrap">
      <section class="card">
        <header class="top">
          <span class="from lbl">Playing from <b>Your playlist</b></span>
          <span class="eqs" aria-hidden="true"><s v-for="n in 4" :key="n"></s></span>
        </header>

        <div class="art">
          <div class="tv" ref="tv">
            <video v-show="hasVideo" ref="vid" poster="/img/cover.webp" playsinline webkit-playsinline preload="auto" @click="toggle"></video>
            <div v-if="buffering && playing" class="buf lbl">LOADING…</div>
            <div v-if="!hasVideo" class="ph"><img src="/img/mainf.webp" alt=""><div class="emoji">{{ song.emoji }}</div></div>
            <button v-if="!playing" class="big" @click="toggle" aria-label="Play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>
            <button class="fs" @click="fullscreen" aria-label="Fullscreen"><svg viewBox="0 0 24 24"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg></button>
          </div>
        </div>

        <div class="meta">
          <div class="tt">
            <h2><span>{{ song.titulo }}</span></h2>
            <p class="art-name">{{ song.artista }}</p>
          </div>
          <button class="ic like" :class="{ on: liked }" @click="liked = !liked" aria-label="Like">
            <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
          </button>
        </div>
        <p class="note">{{ song.nota }}</p>

        <div class="prog">
          <div class="bar" :class="{ drag: seeking }" @pointerdown="seekDown" @pointermove="seekMove" @pointerup="seekUp" @pointercancel="seekUp">
            <i :style="{ width: pct + '%' }"></i><u :style="{ left: pct + '%' }"></u>
          </div>
          <div class="times"><span>{{ fmt(time) }}</span><span>-{{ fmt(Math.max(0, dur - time)) }}</span></div>
        </div>

        <div class="ctrl">
          <button class="ic sm" :class="{ on: shuffle }" @click="shuffle = !shuffle" aria-label="Shuffle"><svg viewBox="0 0 24 24"><path d="M10.59 9.17 5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/></svg></button>
          <button class="ic" @click="go(cur - 1)" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg></button>
          <button class="play" @click="toggle" :aria-label="playing ? 'Pause' : 'Play'">
            <svg v-if="!playing" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            <svg v-else viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
          </button>
          <button class="ic" @click="go(cur + 1)" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/></svg></button>
          <button class="ic sm" :class="{ on: repeat }" @click="repeat = !repeat" aria-label="Repeat"><svg viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/></svg></button>
        </div>

        <div class="foot">
          <button class="ic sm" @click="mute" aria-label="Mute">
            <svg v-if="!muted && vol > 0" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg>
            <svg v-else viewBox="0 0 24 24"><path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z"/></svg>
          </button>
          <input class="volr" v-model.number="vol" type="range" min="0" max="1" step="0.05" :style="{ '--v': (muted ? 0 : vol) * 100 + '%' }">
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.music{overflow-y:auto;-webkit-overflow-scrolling:touch}
.wrap{position:relative;z-index:1;min-height:100%;display:grid;place-items:center;padding:70px 18px 34px}

/* ---------- spinning records ---------- */
.disc{--d:clamp(240px,28vw,440px);position:fixed;top:50%;width:var(--d);height:var(--d);margin-top:calc(var(--d) / -2);z-index:0;pointer-events:none;filter:drop-shadow(0 0 40px rgba(230,0,18,.45))}
.disc.l{left:calc(var(--d) * -.5)}
.disc.r{right:calc(var(--d) * -.5)}
.spin{width:100%;height:100%;animation:turn 18s linear infinite}
.vinyl{position:relative;width:100%;height:100%;border-radius:50%;animation:turn 3.4s linear infinite;animation-play-state:paused;
  background:repeating-radial-gradient(circle at 50% 50%,#0b0b0b 0 2px,#1d1d1d 3px 4px),#0b0b0b;box-shadow:0 0 0 3px #000,0 0 0 6px rgba(255,255,255,.08)}
.playing .vinyl{animation-play-state:running}
.vinyl img{position:absolute;left:30%;top:30%;width:40%;height:40%;border-radius:50%;object-fit:cover;border:4px solid #0a0a0a;box-shadow:0 0 0 2px rgba(255,255,255,.12)}
.vinyl::after{content:"";position:absolute;left:47%;top:47%;width:6%;height:6%;border-radius:50%;background:#0d0d0d;box-shadow:0 0 0 2px rgba(255,255,255,.25)}
/* static light reflection over the record (it does not turn with it, so it looks real) */
.disc::after{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 20deg,transparent 0 18%,rgba(255,255,255,.16) 24%,transparent 30% 68%,rgba(255,255,255,.12) 74%,transparent 80%)}
@keyframes turn{to{rotate:360deg}}
.card{--accent:var(--red);position:relative;width:min(100%,520px);display:grid;gap:14px;padding:20px 22px 20px;border-radius:22px;color:#fff;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;
  background:linear-gradient(180deg,#8a0a1c 0%,#4a0710 34%,#161012 78%);box-shadow:0 30px 70px rgba(0,0,0,.65),0 0 0 1px rgba(255,255,255,.07) inset;animation:slam .5s cubic-bezier(.2,1.2,.3,1)}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.from{font-size:.78rem;letter-spacing:.14em;opacity:.8}
.from b{font-weight:400;color:#fff;opacity:1}
.eqs{display:flex;gap:3px;align-items:flex-end;height:16px}
.eqs s{width:3px;height:4px;background:#fff;border-radius:2px;opacity:.9}
.playing .eqs s{animation:eq .6s ease-in-out infinite alternate}
.eqs s:nth-child(2){animation-delay:.15s}.eqs s:nth-child(3){animation-delay:.3s}.eqs s:nth-child(4){animation-delay:.1s}
@keyframes eq{to{height:16px}}

.art{border-radius:12px;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.55);background:#000}
.tv{position:relative;aspect-ratio:16/9;background:#000;overflow:hidden}
.buf{position:absolute;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.45);color:#fff;font-size:1.05rem;letter-spacing:.25em;pointer-events:none;animation:blink 1s ease-in-out infinite alternate}
@keyframes blink{to{opacity:.45}}
.tv video{width:100%;height:100%;object-fit:cover;display:block;cursor:pointer}
.ph{position:absolute;inset:0;display:grid;place-items:center;background:var(--red)}
.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;opacity:.85}
.emoji{position:relative;font-size:4rem;filter:drop-shadow(4px 4px 0 #000)}
.playing .emoji{animation:spin 6s linear infinite}
@keyframes spin{to{rotate:360deg}}
.big{position:absolute;inset:0;margin:auto;width:70px;height:70px;border:0;border-radius:50%;background:rgba(255,255,255,.95);color:#000;cursor:pointer;display:grid;place-items:center;box-shadow:0 8px 24px rgba(0,0,0,.5);transition:scale .15s}
.big:hover{scale:1.08}
.big svg{width:34px;height:34px;fill:currentColor}
.fs{position:absolute;right:10px;bottom:10px;width:34px;height:34px;border:0;border-radius:8px;background:rgba(0,0,0,.55);cursor:pointer;display:grid;place-items:center;opacity:.9}
.fs:hover{background:rgba(0,0,0,.8)}
.fs svg{width:20px;height:20px;fill:#fff}

.meta{display:flex;align-items:center;gap:14px;margin-top:6px}
.tt{flex:1;min-width:0}
h2{font-size:clamp(1.35rem,5vw,1.75rem);font-weight:800;letter-spacing:-.01em;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-transform:capitalize}
.art-name{margin-top:2px;font-size:1rem;color:rgba(255,255,255,.72);font-weight:500;text-transform:capitalize}
.note{font-size:.88rem;color:rgba(255,255,255,.62);padding-left:12px;border-left:3px solid var(--red);min-height:1.4em}

.ic{background:none;border:0;color:#fff;cursor:pointer;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;opacity:.9;transition:transform .15s,opacity .15s,color .15s}
.ic:hover{opacity:1;transform:scale(1.1)}
.ic svg{width:30px;height:30px;fill:currentColor}
.ic.sm svg{width:22px;height:22px}
.ic.sm{opacity:.6}
.ic.sm.on{color:#ff4d5e;opacity:1}
.like svg{width:28px;height:28px;fill:none;stroke:#fff;stroke-width:1.8}
.like.on svg{fill:#ff4d5e;stroke:#ff4d5e;animation:pop .35s cubic-bezier(.2,1.6,.4,1)}
@keyframes pop{from{scale:.6}}

.prog{display:grid;gap:6px;margin-top:2px}
.bar{position:relative;height:5px;border-radius:3px;background:rgba(255,255,255,.25);cursor:pointer;touch-action:none}
.bar::before{content:"";position:absolute;inset:-14px 0}
.bar i{position:absolute;inset:0 auto 0 0;border-radius:3px;background:#fff;pointer-events:none;transition:background .15s}
.bar u{position:absolute;top:50%;width:13px;height:13px;margin:-6.5px 0 0 -6.5px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.5);pointer-events:none;scale:0;transition:scale .15s}
.bar:hover u,.bar.drag u{scale:1}
.bar:hover i,.bar.drag i{background:#ff5a6a}
.times{display:flex;justify-content:space-between;font-size:.78rem;color:rgba(255,255,255,.65);font-variant-numeric:tabular-nums}

.ctrl{display:flex;align-items:center;justify-content:center;gap:clamp(4px,3vw,18px)}
.play{width:66px;height:66px;border:0;border-radius:50%;background:#fff;color:#000;cursor:pointer;display:grid;place-items:center;transition:transform .15s;box-shadow:0 6px 18px rgba(0,0,0,.4)}
.play:hover{transform:scale(1.07)}
.play:active{transform:scale(.96)}
.play svg{width:34px;height:34px;fill:currentColor}

.foot{display:flex;align-items:center;gap:8px;margin-top:-4px}
.volr{-webkit-appearance:none;appearance:none;flex:1;height:4px;border-radius:2px;outline:none;cursor:pointer;background:linear-gradient(90deg,#fff var(--v),rgba(255,255,255,.25) var(--v))}
.volr::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:#fff;border:0}
.volr::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:#fff;border:0}

@media (max-width:700px){
  .wrap{padding:max(64px,calc(env(safe-area-inset-top) + 56px)) 14px 24px;place-items:start center}
  .card{padding:18px 18px 22px;border-radius:22px;gap:16px}
  .top{margin-bottom:-2px}
  .tv{aspect-ratio:16/10}
  .big{width:64px;height:64px}
  .meta{margin-top:8px}
  .note{font-size:.92rem}
  .prog{margin-top:6px}
  .ctrl{margin-top:4px;gap:clamp(2px,2.5vw,14px)}
  .ic{width:46px;height:46px}
  .play{width:70px;height:70px}
  .foot{display:none}
  /* the records peek out of the bottom corners, where the card leaves free space */
  .disc{--d:min(58vw,250px);top:auto;margin-top:0;bottom:max(34px,calc(env(safe-area-inset-bottom) + 24px))}
  .disc.l{left:calc(var(--d) * -.42)}
  .disc.r{right:calc(var(--d) * -.42)}
}
@media (max-width:700px) and (max-height:700px){ .disc{display:none} }
</style>
