<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { config } from '../config'
import { sfx } from '../audio'
import P5Text from './P5Text.vue'

const emit = defineEmits<{ back: []; finish: [] }>()
const rp = config.respuesta
type Opt = { texto: string; alex: string; seguir?: Opt[] }
const opts = ref<Opt[]>(rp.opciones)          // the answers Ale can pick right now
const saidText = ref('')                        // Alex's line that stays on screen above the answers
const byeText = ref('')                         // Alex's reply to what Ale picked
let follow: Opt[] | undefined                   // second menu (if the picked answer has one)
// stages: talk (the lines) -> reply (Ale picks an answer) -> bye (Alex's goodbye) -> finish
const stage = ref<'talk' | 'reply' | 'bye'>('talk')
const sel = ref(0)
const picked = ref(-1)
const lines = config.dialogo
const i = ref(0)
const shown = ref('')
const done = ref(false)
let timer: number | undefined
// Alex's 3 poses: idle (no text), speak1 (mouth closed) and speak2 (mouth open): they alternate only while text is being typed
const POSES = { idle: '/img/alex_idle.webp', s1: '/img/alex_s1.webp', s2: '/img/alex_s2.webp' }
const mouth = ref(false)
const talking = ref(false)
let lip: number | undefined
const pose = computed(() => (!talking.value ? 'idle' : mouth.value ? 's2' : 's1'))
function talk(on: boolean) {
  clearInterval(lip); mouth.value = false; talking.value = on
  if (on) lip = window.setInterval(() => (mouth.value = !mouth.value), 140)
}

function type(full: string) {
  clearInterval(timer); shown.value = ''; done.value = false; talk(true)
  let n = 0
  timer = window.setInterval(() => {
    shown.value = full.slice(0, ++n)
    if (n >= full.length) { clearInterval(timer); done.value = true; talk(false) }
  }, 26)
}
const curText = () => (stage.value === 'bye' ? byeText.value : lines[i.value])
function next() {
  if (stage.value === 'reply') return
  if (!done.value) { clearInterval(timer); shown.value = curText(); done.value = true; talk(false); return }
  if (stage.value === 'bye') {
    if (follow) { opts.value = follow; follow = undefined; saidText.value = byeText.value; stage.value = 'reply'; sel.value = 0; picked.value = -1; shown.value = ''; sfx(0.5); return }
    emit('finish'); return
  }
  if (i.value < lines.length - 1) { i.value++; sfx(0.3); type(lines[i.value]) }
  else { saidText.value = lines[lines.length - 1]; stage.value = 'reply'; sel.value = 0; picked.value = -1; shown.value = ''; sfx(0.5) }
}
function choose(n: number) {
  if (stage.value !== 'reply' || picked.value >= 0) return
  sel.value = n; picked.value = n; sfx(0.6)
  const o = opts.value[n]
  window.setTimeout(() => { byeText.value = o.alex; follow = o.seguir; stage.value = 'bye'; type(o.alex) }, 750)
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') { emit('back'); return }
  if (stage.value === 'reply') {
    if (e.key === 'ArrowUp') { sel.value = (sel.value + opts.value.length - 1) % opts.value.length; sfx(0.2) }
    if (e.key === 'ArrowDown') { sel.value = (sel.value + 1) % opts.value.length; sfx(0.2) }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(sel.value) }
    return
  }
  if (e.key === 'Enter' || e.key === ' ') next()
}
onMounted(() => { [...Object.values(POSES), rp.foto].forEach((s) => { new Image().src = s }); type(lines[0]); window.addEventListener('keydown', onKey) })
onUnmounted(() => { clearInterval(timer); clearInterval(lip); window.removeEventListener('keydown', onKey) })
</script>

<template>
  <div class="scene dlg" @click="next">
    <button class="back" @click.stop="emit('back')">Back</button>
    <div class="slash"></div>
    <!-- Alex on the left, cut with the slanted white line on his right side (like the original bust) -->
    <div class="alexw" :class="{ away: stage === 'reply' }"><div class="alexin">
      <!-- the group is re-created when switching idle <-> talking, so the Persona-style cut-in plays; mouth swaps inside it are instant -->
      <div class="grp" :key="talking ? 'talk' : 'idle'">
        <img v-for="(src, k) in POSES" :key="k" :src="src" :class="{ on: k === pose }" alt="" draggable="false">
      </div>
    </div></div>
    <div v-if="stage !== 'reply'" class="box">
      <div class="name p5"><P5Text :text="config.tuNombre" :seed="4" /></div>
      <div class="boxin">
        <p :key="i" :class="{ first: i === 0 }">{{ shown }}</p>
        <span class="more lbl">{{ done ? (i < lines.length - 1 ? '▼' : 'end ◆') : '' }}</span>
      </div>
    </div>
    <div v-if="stage === 'talk'" class="count lbl">{{ i + 1 }} / {{ lines.length }}</div>


    <!-- Ale's reply: portrait panel on the right + the three answers pointing at it -->
    <template v-if="stage === 'reply'">
      <div class="fade"></div>
      <!-- Alex's last line stays on screen as plain text, like the speaker in the Persona reference -->
      <div class="said">
        <div class="sn p5"><P5Text :text="config.tuNombre" :seed="4" /></div>
        <p>{{ saidText }}</p>
      </div>
      <div class="ale"><div class="alein"><img :src="rp.foto" alt="" draggable="false" :style="{ objectPosition: rp.foco[0] + '% ' + rp.foco[1] + '%' }"></div></div>
      <div class="opts">
        <div v-for="(o, n) in opts" :key="n" class="optw" :class="{ on: n === sel, picked: n === picked, gone: picked >= 0 && n !== picked }" :style="{ '--n': n }" @mouseenter="picked < 0 && (sel = n)" @click.stop="choose(n)">
          <div class="opt"><span>{{ o.texto }}</span></div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.dlg{overflow:hidden;cursor:pointer;user-select:none}
.slash{position:absolute;inset:0;background:var(--red);clip-path:polygon(0 30%,100% 8%,100% 62%,0 86%);animation:bandin .5s cubic-bezier(.2,1,.3,1) both,sway 5s .5s ease-in-out infinite alternate}
/* two straight black stripes, parallel to the slash edges; same timing as the slash so they sway with it */
.slash::before,.slash::after{content:"";position:absolute;inset:0;background:#0d0d0d;animation:fadein .4s .45s both}
.slash::before{clip-path:polygon(0 34%,100% 12%,100% 17%,0 39%);animation:fadein .4s .45s both,swayA 5s .5s ease-in-out infinite alternate}
.slash::after{clip-path:polygon(0 77%,100% 53%,100% 58%,0 82%);animation:fadein .4s .45s both,swayB 5s .5s ease-in-out infinite alternate}
@keyframes swayA{to{clip-path:polygon(0 29%,100% 17%,100% 22%,0 34%)}}
@keyframes swayB{to{clip-path:polygon(0 72%,100% 58%,100% 63%,0 77%)}}
@keyframes bandin{from{clip-path:polygon(0 100%,100% 100%,100% 100%,0 100%)}}
@keyframes sway{to{clip-path:polygon(0 25%,100% 13%,100% 67%,0 81%)}}
/* ALEX: white line on the RIGHT edge of the cut-out */
.alexw{position:absolute;left:0;bottom:0;height:min(90vh,800px);aspect-ratio:800/1062;max-width:58vw;filter:drop-shadow(6px 0 0 #fff);animation:inl .5s cubic-bezier(.2,1,.3,1) both,breathe 4s .5s ease-in-out infinite}
.alexin{width:100%;height:100%;clip-path:polygon(0 0,90% 0,90% 64%,60% 100%,0 100%)}
.grp{position:relative;width:100%;height:100%;animation:cutin .32s cubic-bezier(.2,1.1,.3,1) both}
.grp img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:left bottom;display:block;opacity:0}
.grp img.on{opacity:1}
@keyframes cutin{0%{clip-path:polygon(100% 0,100% 0,100% 100%,100% 100%);translate:12% 0;filter:brightness(2.2)}60%{filter:brightness(1.4)}100%{clip-path:polygon(0 0,100% 0,100% 100%,0 100%);translate:0 0;filter:none}}
@keyframes breathe{50%{translate:0 -10px;scale:1.015}}
@keyframes inl{from{transform:translateX(-120%) rotate(-6deg)}}
/* speech bubble to the right of Alex (Persona 5 style: jagged tail pointing at the speaker) */
.box{position:absolute;left:min(35vw,600px);bottom:9vh;width:min(60vw,840px);max-width:calc(100vw - min(35vw,600px) - 3vw);filter:drop-shadow(4px 0 0 #fff) drop-shadow(-4px 0 0 #fff) drop-shadow(0 4px 0 #fff) drop-shadow(0 -4px 0 #fff) drop-shadow(10px 10px 0 var(--red));transform-origin:left center;animation:bpop .4s .45s both cubic-bezier(.2,1.5,.4,1)}
@keyframes bpop{from{scale:0;rotate:-12deg;opacity:0}}
@keyframes npop{from{scale:0;rotate:-14deg;opacity:0}}
.boxin{animation:tilt 4s ease-in-out infinite;background:#0d0d0d;clip-path:polygon(0 50%,5% 34%,3.5% 18%,9% 4%,100% 0,98% 100%,8% 100%,4.5% 84%,6% 68%);padding:40px 34px 30px 11%;min-height:200px;position:relative}
.name{transform-origin:left bottom;animation:npop .35s .75s both cubic-bezier(.2,1.6,.4,1),nbob 1.4s 1.2s ease-in-out infinite;position:absolute;z-index:2;top:-24px;left:9%;background:#fff;color:#000;padding:6px 38px 6px 30px;font-size:clamp(1.3rem,2.6vw,2rem);line-height:1;clip-path:polygon(0 100%,6% 10%,100% 0,95% 78%,30% 100%);transform:rotate(-4deg)}
p{font-size:clamp(1.15rem,2.6vw,1.9rem);line-height:1.45;font-weight:600;animation:none}
p.first{animation:shake .13s 1s 4 alternate both}
@keyframes shake{to{translate:3px -2px}}
.more{position:absolute;right:26px;bottom:12px;color:var(--red);font-size:1.5rem;animation:bob .8s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(6px)}}
@keyframes nbob{50%{translate:0 -3px}}
@keyframes tilt{50%{rotate:.4deg;translate:0 -3px}}
.count{position:absolute;top:16px;right:18px;font-size:1.1rem;background:#000;padding:2px 14px;transform:skew(-10deg)}
/* Ale's panel: slanted, with the white line on its LEFT edge */
.ale{--pw:min(34vw,560px);position:absolute;right:0;top:0;bottom:0;width:var(--pw);filter:drop-shadow(-13px 0 0 #fff) drop-shadow(-4px 0 0 #000);animation:inr .5s cubic-bezier(.2,1,.3,1) both}
.alein{height:100%;background:#1a0004;clip-path:polygon(30% 0,100% 0,100% 100%,0 100%)}
.alein img{width:100%;height:100%;object-fit:cover;display:block}
@keyframes inr{from{transform:translateX(110%)}}
/* the three answers (Persona style): black boxes with white outline, pointed left tip, jagged right end, stacked tight and staggered */
.opts{position:absolute;right:calc(min(34vw,560px) - 96px);bottom:10vh;width:min(48vw,660px);display:grid;gap:0;justify-items:end}
.opts::before{content:"";position:absolute;left:2%;top:-62px;width:42%;height:70px;background:#fff;clip-path:polygon(0 0,100% 60%,100% 100%,24% 24%);filter:drop-shadow(3px 3px 0 #000)}
.optw{--dx:0px;--hx:0px;--rot:-3deg;width:100%;cursor:pointer;margin-top:-9px;rotate:var(--rot);translate:calc(var(--dx) + var(--hx)) 0;filter:drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(8px 8px 0 #000);animation:optin .45s calc(.25s + var(--n) * .12s) both cubic-bezier(.2,1.4,.4,1);transition:translate .18s,opacity .3s}
.optw:first-child{margin-top:0}
.optw:nth-child(1){--dx:0px;--rot:-3deg}
.optw:nth-child(2){--dx:-6%;--rot:-2deg;width:96%}
.optw:nth-child(3){--dx:5%;--rot:-4deg;width:94%}
.optw.on{--hx:-14px}
.opt{background:#0d0d0d;color:#fff;padding:17px 64px 17px 50px;clip-path:polygon(0 62%,4.5% 4%,95% 0,100% 36%,95% 44%,100% 60%,95% 68%,98% 100%,7% 96%);transition:background .15s,color .15s}
.opt span{font-weight:800;font-style:italic;font-size:clamp(1.1rem,2.2vw,1.7rem);letter-spacing:.02em}
.optw.on .opt{background:#fff;color:#000}
.optw.picked{animation:flash .18s 3 alternate}
.optw.gone{opacity:0}
@keyframes optin{from{transform:translateX(120%);opacity:0}}
@keyframes flash{to{scale:1.05}}
/* speaker's last line, left-bottom, plain (like the reference) */
.fade{position:absolute;left:0;right:0;bottom:0;height:34vh;background:linear-gradient(transparent,rgba(0,0,0,.72));pointer-events:none;animation:fadein .4s both}
.said{position:absolute;left:min(31vw,440px);bottom:5vh;width:min(40vw,620px);z-index:2;animation:fadein .5s .2s both}
.sn{display:inline-block;background:#000;color:#fff;padding:4px 30px 4px 24px;font-size:clamp(1rem,1.8vw,1.4rem);line-height:1.1;clip-path:polygon(0 100%,5% 6%,100% 0,94% 80%,28% 100%);transform:rotate(-4deg);box-shadow:0 0 0 2px #fff}
.said p{margin-top:6px;color:#e6e6e6;font-weight:600;font-size:clamp(.95rem,1.55vw,1.3rem);line-height:1.4;text-shadow:2px 2px 0 #000}
.alexw{transition:opacity .3s}
@media (max-width:700px){
  .alexw.away{opacity:0}
  .ale{--pw:48vw;left:0;right:auto;top:auto;height:64vh;height:64dvh;width:var(--pw);filter:drop-shadow(13px 0 0 #fff) drop-shadow(4px 0 0 #000);animation:inl .5s cubic-bezier(.2,1,.3,1) both}
  .alein{clip-path:polygon(0 0,100% 0,66% 100%,0 100%)}
  .alein img{object-position:center 30%}
  .opts{left:38vw;right:3vw;width:auto;bottom:calc(max(3vh,env(safe-area-inset-bottom)) + 22dvh);gap:0}
  .opts::before,.fade,.said{display:none}
  .optw{width:100%!important;--dx:0px!important;--rot:2deg!important}
  .optw:nth-child(2){--dx:2%!important}
  .optw:nth-child(3){--dx:-2%!important}
  .optw.on{--hx:10px}
  .opt{padding:13px 24px 13px 44px;clip-path:polygon(100% 62%,95.5% 4%,5% 0,0 36%,5% 44%,0 60%,5% 68%,2% 100%,93% 96%)}
  .opt span{font-size:1rem;line-height:1.15;display:block}
  .alexw{height:46vh;height:46dvh;max-width:72vw;bottom:calc(max(3vh,env(safe-area-inset-bottom)) + 135px)}
  .box{left:3vw;right:3vw;width:auto;max-width:none;bottom:max(3vh,env(safe-area-inset-bottom))}
  .boxin{padding:36px 20px 34px 12%;min-height:190px}
  .name{left:10%}
  .count{top:76px;right:12px}
}
</style>
