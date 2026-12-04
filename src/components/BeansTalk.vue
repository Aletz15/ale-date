<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import P5Text from './P5Text.vue'

// Persona-5 style talk cut-in: the cat on the left, name tag + jagged black bubble to its RIGHT (desktop and phone)
const props = defineProps<{ who: string; text: string; img?: string }>()
const emit = defineEmits<{ close: [] }>()
const leaving = ref(false)
let t1: number | undefined
let t2: number | undefined
function finish() {
  if (leaving.value) return
  leaving.value = true; clearTimeout(t1)
  t2 = window.setTimeout(() => emit('close'), 260)
}
function onKey(e: KeyboardEvent) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish() } }
onMounted(() => { window.addEventListener('keydown', onKey); t1 = window.setTimeout(finish, 3600) })
onUnmounted(() => { window.removeEventListener('keydown', onKey); clearTimeout(t1); clearTimeout(t2) })

/* phone: tighter hand-made P5 lettering (the wide-spaced desktop one doesn't fit next to the cat) */
function letters(s: string, seed: number) {
  const rnd = (n: number) => { const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x) }
  let k = 0
  // grouped by word so a word never breaks across two lines
  return s.split(' ').map((w) => [...w].map((c) => { const i = k++; return { c, r: (rnd(i) - 0.5) * 14, y: (rnd(i + 40) - 0.5) * 7, s: 0.96 + rnd(i + 80) * 0.2 } }))
}
</script>

<template>
  <Teleport to="body">
    <div class="bt" :class="{ out: leaving }" @click="finish">
      <div class="dim"></div>
      <div class="band"></div>
      <div class="cat"><img :src="props.img || '/img/catbeans.webp'" alt="" draggable="false"></div>
      <div class="talk">
        <div class="tagw"><div class="tag p5">
          <span class="desk"><P5Text :text="props.who" :seed="7" /></span>
          <span class="mob"><span v-for="(w, wi) in letters(props.who, 7)" :key="wi" class="wd"><i v-for="(l, n) in w" :key="n" class="lt" :style="{ transform: `translateY(${l.y}px) rotate(${l.r}deg) scale(${l.s})` }">{{ l.c }}</i></span></span>
        </div></div>
        <div class="bubw"><div class="bub"><span class="p5 line">
          <span class="desk"><P5Text :text="props.text" :seed="3" /></span>
          <span class="mob"><span v-for="(w, wi) in letters(props.text, 3)" :key="wi" class="wd"><i v-for="(l, n) in w" :key="n" class="lt" :style="{ transform: `translateY(${l.y}px) rotate(${l.r}deg) scale(${l.s})` }">{{ l.c }}</i></span></span>
        </span></div></div>
      </div>
      <span class="skip lbl">tap to skip</span>
    </div>
  </Teleport>
</template>

<style scoped>
.bt{position:fixed;inset:0;z-index:310;overflow:hidden;cursor:pointer;user-select:none;animation:fxin .22s both}
.bt.out{animation:fxout .26s both}
@keyframes fxin{from{opacity:0}}
@keyframes fxout{to{opacity:0}}
.dim{position:absolute;inset:0;background:rgba(0,0,0,.82)}
.band{position:absolute;inset:0;background:var(--red);clip-path:polygon(0 52%,100% 30%,100% 100%,0 100%);opacity:.9;animation:bandin .5s cubic-bezier(.2,1,.3,1) both}
@keyframes bandin{from{clip-path:polygon(0 100%,100% 100%,100% 100%,0 100%)}}

.cat{position:absolute;left:-3vw;bottom:0;height:min(86vh,780px);aspect-ratio:800/894;max-width:62vw;filter:drop-shadow(5px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(12px 10px 0 #000);animation:catin .5s cubic-bezier(.2,1.15,.3,1) both,catbob 3.2s .5s ease-in-out infinite}
.cat img{width:100%;height:100%;object-fit:contain;object-position:left bottom;display:block}
@keyframes catin{from{transform:translateX(-110%) rotate(-6deg)}}
@keyframes catbob{50%{translate:0 -8px;rotate:.8deg}}

.talk{position:absolute;left:min(46vw,640px);right:4vw;top:50%;translate:0 -42%;display:grid;gap:0;justify-items:start}
.tagw{filter:drop-shadow(6px 6px 0 #000);margin-left:2vw;z-index:2;animation:pop .35s .3s both cubic-bezier(.2,1.6,.4,1);transform-origin:left bottom}
.tag{background:#fff;color:#000;padding:14px 64px 14px 56px;font-size:clamp(1.4rem,4vw,2.6rem);line-height:1;clip-path:polygon(0 100%,7% 14%,100% 0,95% 74%,34% 100%);transform:rotate(-7deg)}
.bubw{margin-top:-14px;width:100%;filter:drop-shadow(4px 0 0 #fff) drop-shadow(-4px 0 0 #fff) drop-shadow(0 4px 0 #fff) drop-shadow(0 -4px 0 #fff) drop-shadow(10px 10px 0 #000);animation:pop .4s .45s both cubic-bezier(.2,1.5,.4,1);transform-origin:left center}
.bub{background:#0d0d0d;color:#fff;min-height:clamp(120px,22vh,190px);display:flex;align-items:center;padding:20px 34px 20px 16%;clip-path:polygon(0 52%,9% 34%,6% 16%,17% 0,100% 6%,100% 100%,15% 100%,8% 84%,10% 70%)}
.line{font-size:clamp(2rem,6.2vw,4.6rem);line-height:1.05;transform:rotate(-1.5deg);animation:shake .13s 1s 4 alternate both}
@keyframes pop{from{transform:scale(0) rotate(-12deg);opacity:0}}
@keyframes shake{to{translate:3px -2px}}
.skip{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));translate:-50% 0;font-size:.85rem;opacity:.55}

.mob{display:none}
.lt{display:inline-block;font-style:normal;letter-spacing:.02em}
.wd{display:inline-block;white-space:nowrap;margin-right:.3em}

@media (max-width:700px){
  .desk{display:none}
  .mob{display:inline}
  .dim{background:rgba(0,0,0,.94)}
  .band{clip-path:polygon(0 48%,100% 31%,100% 100%,0 100%)}
  /* phone: small cat bottom-left (slanted cut on its right) and the bubble to ITS RIGHT, level with its head */
  .cat{height:42vh;height:42dvh;left:-11vw;max-width:96vw}
  .cat img{clip-path:polygon(0 0,100% 0,100% 30%,86% 100%,0 100%)}
  .talk{left:40vw;right:3vw;top:auto;bottom:25vh;bottom:25dvh;translate:0 0}
  .tagw{margin-left:0}
  .tag{font-size:1.15rem;padding:9px 34px 9px 28px}
  .bub{padding:12px 12px 12px 21%;min-height:96px}
  .line{font-size:clamp(1.25rem,6.6vw,1.9rem);line-height:1.1}
  .skip{bottom:auto;top:max(12px,env(safe-area-inset-top));font-size:.75rem}
}
</style>
