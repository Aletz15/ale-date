<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { bgmOn, bgmPause, bgmPlay } from '../audio'
import P5Text from './P5Text.vue'

type Member = { nombre: string; foto: string; foco: number[] }
const props = defineProps<{
  kind: 'sleep' | 'kiss' | 'skill'
  name: string
  desc: string
  from: Member
  to?: Member
  emoji?: string
  video?: string
}>()
const emit = defineEmits<{ close: [] }>()

const leaving = ref(false)
const vid = ref<HTMLVideoElement | null>(null)
let t1: number | undefined
let t2: number | undefined
let resumeBgm = false
let closed = false

function finish() {
  if (closed) return
  closed = true; leaving.value = true
  clearTimeout(t1)
  t2 = window.setTimeout(() => emit('close'), 280)
}
const pos = (m: Member) => `${m.foco[0]}% ${m.foco[1]}%`

// floating particles (hearts for the kiss, the skill's emoji for the rest)
const bits = Array.from({ length: props.kind === 'kiss' ? 30 : 16 }, (_, i) => ({
  l: 4 + ((i * 37) % 92),
  d: ((i * 53) % 18) / 10,
  t: 2.4 + ((i * 29) % 16) / 10,
  s: 1.2 + ((i * 17) % 20) / 10,
  x: ((i * 41) % 9) - 4,
}))

function onKey(e: KeyboardEvent) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish() } }

onMounted(() => {
  window.addEventListener('keydown', onKey)
  if (props.kind === 'sleep') {
    // the background music steps aside while the cat sleeps; it comes back afterwards
    if (bgmOn.value) { resumeBgm = true; bgmPause() }
    const v = vid.value
    if (v) v.play().catch(() => { v.muted = true; v.play().catch(finish) })
  } else {
    t1 = window.setTimeout(finish, props.kind === 'kiss' ? 3400 : 2300)
  }
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  clearTimeout(t1); clearTimeout(t2)
  vid.value?.pause()
  if (resumeBgm) bgmPlay()
})
</script>

<template>
  <Teleport to="body">
    <div class="fx" :class="[kind, { out: leaving }]" @click="finish">
      <div class="dim"></div>
      <div class="band"></div>

      <!-- SLEEP: the cat video, played once -->
      <div v-if="kind === 'sleep'" class="zcard">
        <div class="ztag lbl">{{ name }}</div>
        <div class="zframe">
          <video ref="vid" :src="video" playsinline webkit-playsinline preload="auto" @ended="finish" @error="finish"></video>
        </div>
        <p class="zdesc">{{ desc }}</p>
        <span class="zz z1 p5">Z</span><span class="zz z2 p5">z</span><span class="zz z3 p5">Z</span>
      </div>

      <!-- KISS: both party members slam in from opposite sides -->
      <template v-else-if="kind === 'kiss' && to">
        <div class="who a"><img :src="from.foto" alt="" :style="{ objectPosition: pos(from) }"><b class="tag lbl">{{ from.nombre }}</b></div>
        <div class="who b"><img :src="to.foto" alt="" :style="{ objectPosition: pos(to) }"><i class="blush"></i><b class="tag lbl">{{ to.nombre }}</b></div>
        <div class="mid">
          <div class="big p5"><P5Text text="KISS!" :seed="3" /></div>
          <div class="heart">♥</div>
          <div class="sub lbl">{{ to.nombre }}'s HP restored <b>+♥ MAX</b></div>
        </div>
        <i v-for="(b, n) in bits" :key="n" class="bit up" :style="{ left: b.l + 'vw', animationDelay: b.d + 's', animationDuration: b.t + 's', fontSize: b.s + 'rem', '--x': b.x + 'vw' }">♥</i>
      </template>

      <!-- ANY OTHER SKILL: callout with the user's portrait -->
      <template v-else>
        <div class="who a solo"><img :src="from.foto" alt="" :style="{ objectPosition: pos(from) }"><b class="tag lbl">{{ from.nombre }}</b></div>
        <div class="call">
          <div class="big p5"><P5Text :text="name" :seed="5" /></div>
          <p class="cdesc">{{ desc }}</p>
        </div>
        <i v-for="(b, n) in bits" :key="n" class="bit" :style="{ left: b.l + 'vw', animationDelay: b.d + 's', animationDuration: b.t + 's', fontSize: b.s * 1.6 + 'rem', '--x': b.x + 'vw' }">{{ emoji }}</i>
      </template>

      <span class="skip lbl">tap to skip</span>
    </div>
  </Teleport>
</template>

<style scoped>
.fx{position:fixed;inset:0;z-index:300;overflow:hidden;cursor:pointer;animation:fxin .25s both;user-select:none}
.fx.out{animation:fxout .28s both}
@keyframes fxin{from{opacity:0}}
@keyframes fxout{to{opacity:0}}
.dim{position:absolute;inset:0;background:rgba(0,0,0,.78)}
.band{position:absolute;inset:0;background:var(--red);clip-path:polygon(0 36%,100% 14%,100% 66%,0 88%);animation:bandin .55s cubic-bezier(.2,1,.3,1) both}
@keyframes bandin{from{clip-path:polygon(0 50%,100% 50%,100% 50%,0 50%)}}
.skip{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));translate:-50% 0;font-size:.85rem;opacity:.55;animation:blink 1.4s ease-in-out infinite}
@keyframes blink{50%{opacity:.25}}

/* ---------- portraits ---------- */
.who{position:absolute;top:50%;width:min(36vw,360px);aspect-ratio:3/4;translate:0 -50%;background:#000;border:5px solid #fff;box-shadow:12px 12px 0 #000}
.who img{width:100%;height:100%;object-fit:cover;display:block}
.who .tag{position:absolute;left:-8px;bottom:-14px;background:#000;color:#fff;padding:2px 20px;font-size:1.3rem;transform:skewX(-12deg);box-shadow:4px 4px 0 var(--red)}
.who.a{left:max(3vw,10px);transform:skewX(-6deg);animation:fromL .6s .05s both cubic-bezier(.2,1.1,.3,1)}
.who.b{right:max(3vw,10px);transform:skewX(-6deg);animation:fromR .6s .05s both cubic-bezier(.2,1.1,.3,1)}
.who.solo{left:max(5vw,10px)}
@keyframes fromL{from{translate:-130% -50%}}
@keyframes fromR{from{translate:130% -50%}}
.who.b .blush{position:absolute;inset:0;background:radial-gradient(circle at 50% 55%,rgba(255,80,130,.65),transparent 65%);animation:blush 1s 1s ease-in-out infinite alternate;opacity:0}
@keyframes blush{to{opacity:1}}

/* ---------- kiss ---------- */
.mid{position:absolute;left:50%;top:50%;translate:-50% -50%;text-align:center;display:grid;gap:6px;justify-items:center;width:min(40vw,420px);pointer-events:none}
.big{font-weight:400;font-size:clamp(2.2rem,7.5vw,6rem);line-height:1;transform:rotate(-4deg);-webkit-text-stroke:8px #000;paint-order:stroke fill;text-shadow:6px 6px 0 var(--red);color:#fff;animation:slamt .5s .35s both cubic-bezier(.2,1.6,.4,1);white-space:nowrap}
.kiss .big{text-shadow:6px 6px 0 #000}
@keyframes slamt{from{transform:scale(0) rotate(-24deg);opacity:0}}
.heart{font-size:clamp(3rem,10vw,6.5rem);line-height:1;color:#fff;text-shadow:0 0 0 #000,5px 5px 0 #000;animation:beat .55s .8s ease-in-out infinite alternate both}
@keyframes beat{from{scale:.8;opacity:0}to{scale:1.15;opacity:1}}
.sub{background:#fff;color:#000;padding:4px 18px;font-size:clamp(1rem,2.6vw,1.5rem);transform:skewX(-10deg) rotate(-2deg);animation:slamt .45s .9s both cubic-bezier(.2,1.6,.4,1)}
.sub b{color:var(--red)}
.bit{position:absolute;bottom:-12vh;color:#ff4d6d;font-style:normal;pointer-events:none;opacity:0;animation:riseup 3s linear both}
.bit:not(.up){color:inherit}
@keyframes riseup{0%{translate:0 0;opacity:0;rotate:-10deg}12%{opacity:1}100%{translate:var(--x) -120vh;opacity:0;rotate:14deg}}

/* ---------- generic skill ---------- */
.call{position:absolute;left:50%;top:50%;translate:-50% -50%;margin-left:min(14vw,160px);text-align:center;width:min(60vw,720px);display:grid;gap:14px;justify-items:center;pointer-events:none}
.call .big{font-size:clamp(2.2rem,8vw,5.6rem);white-space:normal}
.cdesc{background:#000;border:2px solid #fff;border-left:6px solid var(--red);padding:8px 18px;font-size:clamp(.95rem,2.3vw,1.25rem);line-height:1.35;transform:skewX(-6deg);animation:slamt .45s .75s both cubic-bezier(.2,1.6,.4,1)}

/* ---------- sleep video ---------- */
.zcard{position:absolute;left:50%;top:50%;translate:-50% -50%;width:min(88vw,560px);display:grid;gap:14px;justify-items:center;animation:zin .55s .05s both cubic-bezier(.2,1.2,.3,1)}
@keyframes zin{from{opacity:0;translate:-50% -30%;scale:.9}}
.ztag{background:var(--red);color:#fff;padding:3px 26px;font-size:clamp(1.1rem,3.4vw,1.6rem);transform:skewX(-12deg);box-shadow:4px 4px 0 #000;margin-bottom:-4px}
.zframe{width:100%;border:5px solid #fff;background:#000;box-shadow:12px 12px 0 var(--red);transform:rotate(-1.2deg);aspect-ratio:366/324}
.zframe video{width:100%;height:100%;object-fit:cover;display:block}
.zdesc{background:#000;border:2px solid #fff;border-left:6px solid var(--red);padding:8px 16px;font-size:clamp(.9rem,2.4vw,1.1rem);line-height:1.35;transform:skewX(-6deg);width:100%}
.zz{position:absolute;color:#fff;-webkit-text-stroke:5px #000;paint-order:stroke fill;text-shadow:4px 4px 0 var(--red);pointer-events:none;animation:zfloat 2.2s ease-in-out infinite both;opacity:0}
.z1{right:-2%;top:-6%;font-size:3.4rem}.z2{right:-10%;top:-16%;font-size:2.4rem;animation-delay:.7s}.z3{right:-4%;top:-26%;font-size:1.8rem;animation-delay:1.4s}
@keyframes zfloat{0%{translate:0 20px;opacity:0}30%{opacity:1}100%{translate:18px -30px;opacity:0}}

@media (max-width:700px){
  .who{width:42vw;border-width:4px;box-shadow:8px 8px 0 #000}
  .who.a,.who.b{top:34%}
  .who.solo{top:50%;width:46vw;left:4vw}
  .who .tag{font-size:1.05rem;padding:2px 14px}
  .mid{top:70%;width:92vw}
  .big{-webkit-text-stroke:6px #000}
  .call{margin-left:0;top:auto;bottom:12%;translate:-50% 0;width:92vw}
  .who.solo{top:30%}
  .band{clip-path:polygon(0 30%,100% 14%,100% 56%,0 72%)}
}
</style>
