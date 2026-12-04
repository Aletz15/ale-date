<script setup lang="ts">
import { config } from '../config'
import { ref } from 'vue'
import { sfx } from '../audio'
import P5Text from './P5Text.vue'
const emit = defineEmits<{ open: [] }>()
// tap the card: it turns around and shows the Lovers arcana (tap again to turn it back)
const flipped = ref(false)
function flip() { flipped.value = !flipped.value; sfx(0.35) }
</script>

<template>
  <div class="scene gate">
    <div class="rays"></div>
    <p class="lbl kicker">You've got a message</p>
    <div class="card" role="button" tabindex="0" aria-label="Turn the card" @click="flip" @keydown.enter.prevent="flip" @keydown.space.prevent="flip">
      <div class="turn" :class="{ flipped }">
        <div class="face front"><img src="/img/card.webp" alt="" draggable="false"></div>
        <div class="face back"><img src="/img/lovers.webp" alt="" draggable="false"></div>
      </div>
    </div>
    <p class="tap lbl" :class="{ gone: flipped }">tap the card</p>
    <h1 class="p5"><P5Text text="For" :seed="2" /> <em><P5Text :text="config.nombre" :seed="5" /></em></h1>
    <button class="btn red" @click="emit('open')">Open</button>
  </div>
</template>

<style scoped>
.gate{padding-top:max(20px,env(safe-area-inset-top))!important;padding-bottom:max(20px,env(safe-area-inset-bottom))!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:var(--red);overflow:hidden;text-align:center;padding:20px}
.gate::after{content:"";position:absolute;inset:0;background:var(--black);clip-path:polygon(0 78%,100% 55%,100% 100%,0 100%);z-index:0}
.rays{position:absolute;width:220vmax;height:220vmax;left:50%;top:50%;translate:-50% -50%;background:repeating-conic-gradient(#e60012 0 7deg,#a3000d 7deg 14deg);animation:turn 40s linear infinite;mask:radial-gradient(circle,#000 0,transparent 55%);z-index:0}
@keyframes turn{to{rotate:360deg}}
.gate>*:not(.rays){position:relative;z-index:1}
.kicker{top:-14px;animation:kick 2.4s ease-in-out infinite;font-size:clamp(1.4rem,5vw,2.2rem);background:var(--black);padding:4px 22px;transform:skew(-10deg) rotate(-2deg);box-shadow:5px 5px 0 var(--white)}
.card{--h:min(44vh,420px);--h:min(44dvh,420px);height:var(--h);aspect-ratio:520/737;max-width:70vw;perspective:1000px;cursor:pointer;filter:drop-shadow(0 0 28px rgba(255,255,255,.55)) drop-shadow(8px 10px 0 #000);animation:float 3.2s ease-in-out infinite;outline:none}
.turn{position:relative;width:100%;height:100%;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;transition:transform .85s cubic-bezier(.3,1.25,.4,1)}
.turn.flipped{transform:rotateY(180deg)}
.face{position:absolute;inset:0;overflow:hidden;border-radius:4px;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.face img{width:100%;height:100%;object-fit:cover;object-position:center;display:block}
/* the front png has a white frame: zoom it inside the card so the art fills it edge to edge (tweak --trim) */
.front img{--trim:1.16;transform:scale(var(--trim))}
.back{transform:rotateY(180deg)}
.tap{margin-top:-6px;font-size:.95rem;letter-spacing:.14em;opacity:.85;animation:blink 1.4s ease-in-out infinite;transition:opacity .3s}
.tap.gone{opacity:0;animation:none}
@keyframes blink{50%{opacity:.35}}
@keyframes kick{50%{translate:0 -4px;rotate:1.5deg}}
.btn{top:16px;animation:pbtn 1.3s ease-in-out infinite}
@keyframes pbtn{50%{scale:1.08}}
@keyframes float{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-14px) rotate(4deg)}}
h1{margin-top:6px;font-size:clamp(2.6rem,12vw,5.5rem);line-height:1;text-shadow:5px 5px 0 var(--black)}
h1 em{font-style:normal;color:var(--black);background:var(--white);padding:0 .2em;display:inline-block;transform:skew(-8deg) rotate(-3deg);text-shadow:none}
</style>
