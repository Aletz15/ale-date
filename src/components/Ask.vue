<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { config } from '../config'
import { playSound } from '../audio'
import P5Text from './P5Text.vue'
import SayBubble from './SayBubble.vue'

const emit = defineEmits<{ back: [] }>()
const won = ref(false)
const noStyle = ref('')
// P5 "new message" ping when the question appears
onMounted(() => { ['/img/alex_idle.webp', '/img/alex_no.webp'].forEach((s) => { new Image().src = s }); setTimeout(() => playSound('/audio/p5-notification.mp3', 0.7), 350) })
// extra: the NO button taunts you with the notification ping + a little callout (first dodge, then every 3rd)
const tries = ref(0)
// Alex's face: idle, or the 'no' pose (hand over his face) with a Persona-style cut-in whenever you try to press No
const face = ref<'idle' | 'no'>('idle')
let faceT: number | undefined
function reactNo() {
  face.value = 'no'
  clearTimeout(faceT); faceT = window.setTimeout(() => { face.value = 'idle' }, 1800)
}
// Alex talks (P5 bubble) every time you go for the No button
const say = ref('')
const sayKey = ref(0)
let sayT: number | undefined
let lastSay = -1
function alexSays() {
  const lines = config.noLineas
  let i = Math.floor(Math.random() * lines.length)
  if (i === lastSay) i = (i + 1) % lines.length   // never repeat the same line twice in a row
  lastSay = i; say.value = lines[i]; sayKey.value++
  clearTimeout(sayT); sayT = window.setTimeout(() => (say.value = ''), 1900)
}
const taunt = ref('')
const taunts = ['Nice try 😏', 'Not that one 💕', 'Wrong button!', 'Just say yes 🥺']
let tauntT: number | undefined
function dodge() {
  tries.value++; reactNo(); alexSays()
  if (tries.value === 1 || tries.value % 3 === 0) {
    playSound('/audio/p5-notification.mp3', 0.55)
    taunt.value = taunts[(tries.value / 3 | 0) % taunts.length]
    clearTimeout(tauntT); tauntT = window.setTimeout(() => (taunt.value = ''), 1400)
  }
  const w = Math.min(window.innerWidth - 160, 520)
  noStyle.value = `transform:skew(-10deg) translate(${(Math.random() - 0.5) * w}px,${(Math.random() - 0.5) * 160}px)`
}
// winner screen: Alex pops in, "shouts" for a moment (mouth closed/open) and settles on his idle pose
const winPose = ref('/img/alex_idle.webp')
function cheer() {
  let n = 0
  const t = window.setInterval(() => {
    winPose.value = ++n % 2 ? '/img/alex_s2.webp' : '/img/alex_s1.webp'
    if (n >= 10) { clearInterval(t); winPose.value = '/img/alex_idle.webp' }
  }, 140)
}
function yes() {
  won.value = true; window.setTimeout(cheer, 700); playSound('/audio/p5-levelup.mp3', 0.9)
  for (let i = 0; i < 90; i++) {
    const s = document.createElement('div')
    const a = Math.random() * Math.PI * 2, d = 150 + Math.random() * Math.min(window.innerWidth, 600)
    s.style.cssText = `position:fixed;left:50%;top:50%;width:16px;height:16px;z-index:1200;pointer-events:none;background:${i % 3 ? '#e60012' : '#fff'};clip-path:polygon(50% 0,100% 100%,0 80%)`
    document.body.appendChild(s)
    s.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 140}px) rotate(${Math.random() * 720}deg) scale(.4)`, opacity: 0 }],
      { duration: 1300 + Math.random() * 900, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => s.remove()
  }
}
</script>

<template>
  <div class="scene ask">
    <button class="back" @click="emit('back')">Back</button>
    <div class="joker"><img :key="face" :src="face === 'no' ? '/img/alex_no.webp' : '/img/alex_idle.webp'" alt="" draggable="false"></div>
    <SayBubble v-if="say" :key="sayKey" class="alexsay" :who="config.tuNombre" :text="say" :seed="sayKey" />
    <div class="content">
      <h2 class="p5"><P5Text :text="config.pregunta" :seed="4" /></h2>
      <div class="btns">
        <button class="btn red" @click="yes">Yes</button>
        <div v-if="taunt" class="taunt lbl">{{ taunt }}</div>
        <button class="btn" :style="noStyle" @mouseenter="dodge" @touchstart.prevent="dodge" @click="dodge">No</button>
      </div>
    </div>
    <div v-if="won" class="win">
      <div class="burst"></div>
      <div class="winalex"><img :src="winPose" alt="" draggable="false"></div>
      <div class="txt"><h2 class="p5"><P5Text :text="config.final" :seed="6" /></h2></div>
      <SayBubble class="winsay" :who="config.tuNombre" :text="config.final2" :seed="9"><span class="hearts">💕</span></SayBubble>
      <button class="btn red tomenu" @click="emit('back')">Back to menu</button>
    </div>
  </div>
</template>

<style scoped>
.ask{overflow:hidden;display:grid;place-items:center}
.joker{animation:sway 4s ease-in-out infinite;position:absolute;right:0;bottom:0;height:min(80vh,680px);aspect-ratio:800/1062;max-width:60vw;opacity:.97;filter:drop-shadow(-6px 0 0 #fff)}
.joker img{width:100%;height:100%;object-fit:contain;object-position:right bottom;display:block;clip-path:polygon(14% 0,100% 0,100% 100%,0 100%);animation:cutin .38s cubic-bezier(.2,1.1,.3,1) both}
@keyframes cutin{0%{clip-path:polygon(100% 0,100% 0,100% 100%,100% 100%);translate:14% 0;filter:brightness(2.2)}60%{filter:brightness(1.4)}100%{clip-path:polygon(14% 0,100% 0,100% 100%,0 100%);translate:0 0;filter:none}}
.btns .red{animation:pbtn 1.1s ease-in-out infinite}
@keyframes pbtn{50%{scale:1.1}}
@keyframes sway{50%{translate:0 -12px;rotate:1.2deg}}
.content{position:relative;z-index:2;text-align:center;display:grid;gap:36px;padding:20px}
h2{font-weight:400;font-size:clamp(2.1rem,8.5vw,5.2rem);line-height:1.05;max-width:92vw;transform:rotate(-3deg);-webkit-text-stroke:8px #000;paint-order:stroke fill;text-shadow:7px 7px 0 var(--red)}
.taunt{position:fixed;left:50%;bottom:max(90px,calc(env(safe-area-inset-bottom) + 70px));translate:-50% 0;z-index:5;background:#fff;color:#000;padding:4px 22px;font-size:1.3rem;transform:skewX(-10deg) rotate(-2deg);box-shadow:5px 5px 0 var(--red);animation:pop .35s cubic-bezier(.2,1.6,.4,1) both;pointer-events:none}
@keyframes pop{from{scale:0}}
.btns{display:flex;gap:26px;justify-content:center;flex-wrap:wrap;min-height:90px}
.win{position:fixed;inset:0;z-index:1000;background:#fff;animation:flash 1.2s both;overflow:hidden;display:grid;place-items:center}
@keyframes flash{0%{background:#fff}25%{background:#000}100%{background:#000}}
.burst{position:absolute;inset:-20%;background:repeating-conic-gradient(#e60012 0 6deg,#7a000a 6deg 12deg);clip-path:circle(0);animation:grow .7s .15s forwards cubic-bezier(.2,1,.3,1)}
@keyframes grow{to{clip-path:circle(75%)}}
.winalex{position:absolute;right:0;bottom:0;height:min(90vh,760px);aspect-ratio:800/1062;max-width:62vw;animation:rise .7s .35s both cubic-bezier(.2,1.2,.3,1);filter:drop-shadow(-13px 0 0 #fff) drop-shadow(-4px 0 0 #000)}
.winalex img{width:100%;height:100%;object-fit:contain;object-position:right bottom;display:block;clip-path:polygon(16% 0,100% 0,100% 100%,0 100%)}
.tomenu{position:absolute;left:max(18px,env(safe-area-inset-left));bottom:max(18px,calc(env(safe-area-inset-bottom) + 14px));z-index:3;font-size:1.05rem;padding:8px 24px;white-space:nowrap;box-shadow:4px 4px 0 var(--white);animation:pop .5s 1.6s both cubic-bezier(.2,1.6,.4,1)}
@keyframes rise{from{transform:translateY(100%)}}
.txt{position:relative;z-index:2;text-align:center;padding:20px;animation:pop .6s .6s both cubic-bezier(.2,1.6,.4,1)}
@keyframes pop{from{transform:scale(0) rotate(-20deg)}}
.txt h2{color:#fff;font-size:clamp(2.6rem,10vw,6rem)}
.alexsay{position:absolute;z-index:4;right:min(34vw,380px);bottom:min(44vh,330px);width:min(42vw,420px)}
/* next to Alex's head: its right edge sits just left of his face */
.winsay{position:absolute;z-index:3;right:min(calc(min(90vh,760px)*.53),40vw);bottom:27vh;width:min(42vw,520px);transform:rotate(-2deg);animation:pop .5s 1.1s both cubic-bezier(.2,1.6,.4,1)}
.hearts{font-size:.8em;margin-left:.2em}
@media (max-width:700px){
  .ask{place-items:start center}
  .content{padding:max(160px,calc(env(safe-area-inset-top) + 150px)) 14px 16px;gap:30px}
  h2{font-size:clamp(1.9rem,9vw,2.7rem);line-height:1.12;max-width:94vw;letter-spacing:.02em;word-spacing:.25em;-webkit-text-stroke:5px #000;text-shadow:4px 4px 0 var(--red)}
  .btns{gap:20px}
  /* the bust stays in the lower part of the screen, behind nothing important */
  .joker{opacity:.55;height:46vh;height:46dvh;right:0;bottom:0;filter:drop-shadow(-5px 0 0 #fff)}
  .winalex{opacity:1;height:62vh;height:62dvh;max-width:52vw}
  .tomenu{font-size:.9rem;padding:6px 16px;box-shadow:3px 3px 0 var(--white)}
  /* phone: bubble on the LEFT of Alex (tail points at him), small and well spaced */
  .alexsay{left:3vw;right:auto;bottom:27dvh;width:60vw}
  /* title centered in the free space above Alex + bubble (no big hole in the middle) */
  .txt{position:absolute;left:0;right:0;top:0;bottom:calc(min(69vw,62dvh) - 6dvh);display:grid;place-items:center}
  .txt h2{font-size:11.8vw}
  /* Alex is a bit smaller (52vw wide, 69vw tall) so the bubble fits on his LEFT, level with his head, tail pointing at him */
  .winsay{left:2vw;right:auto;bottom:calc(min(69vw,62dvh)*.5);width:54vw}
}
@media (max-width:700px) and (max-height:640px){ .joker{height:38dvh} .content{gap:20px} }
</style>