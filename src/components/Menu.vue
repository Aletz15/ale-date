<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { config } from '../config'
import { sfx } from '../audio'
import P5Text from './P5Text.vue'

const emit = defineEmits<{ pick: [s: 'about' | 'music' | 'party' | 'ask'] }>()
const items = [
  { label: 'I LIKE YOU', sub: 'What I want to tell you', scene: 'about', img: '/fotos/alereal.webp', pos: '58% 40%' },
  { label: 'MUSIC', sub: 'A song for you', scene: 'music', img: '/fotos/music.webp', fit: true, pos: '50% 50%' },
  { label: 'PARTY', sub: 'The crew', scene: 'party', img: '/fotos/acat2.webp', pos: '35% 48%' },
  { label: 'ONE QUESTION', sub: 'The most important one', scene: 'ask', img: '/fotos/alexreal.webp', pos: '50% 38%' },
] as const
const active = ref(0)
function chars(label: string, i: number) {
  return [...label].map((c, k) => ({
    c, sp: c === ' ',
    r: (((i * 37 + k * 53) % 7) - 3) * 0.9,
    y: (((i * 17 + k * 29) % 5) - 2) * 1.5,
  }))
}
function set(i: number) { if (i !== active.value) { active.value = i; sfx(0.35) } }
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowUp') set(Math.max(0, active.value - 1))
  if (e.key === 'ArrowDown') set(Math.min(items.length - 1, active.value + 1))
  if (e.key === 'Enter') emit('pick', items[active.value].scene)
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="scene menu">
    <div class="portrait" :key="active"><div class="pimg" :class="{ fit: (items[active] as any).fit }" :style="{ '--bg': 'url(' + items[active].img + ')' }"><img :src="items[active].img" alt="" :style="{ objectPosition: items[active].pos }"></div></div>
    <header class="p5"><small class="lbl">For</small><b><P5Text :text="config.nombre" :seed="3" /></b></header>
    <ul>
      <li v-for="(it, i) in items" :key="it.label">
        <button class="item p5" :class="{ on: i === active }" :style="{ '--sk': -4 - i * 2 + 'deg', '--ml': i * 22 + 'px' }"
          @mouseenter="set(i)" @focus="set(i)" @click="active = i; emit('pick', it.scene)">
          <span class="lt"><span v-for="(ch, k) in chars(it.label, i)" :key="k" class="ch" :class="{ sp: ch.sp }"
            :style="{ '--r': ch.r + 'deg', '--y': ch.y + 'px', '--k': k }">{{ ch.sp ? '' : ch.c }}</span></span>
        </button>
        <small v-if="i === active" class="sub lbl">{{ it.sub }}</small>
      </li>
    </ul>
    <p class="hint lbl">▲▼ choose · enter to open</p>
  </div>
</template>

<style scoped>
.menu{overflow:hidden}
.portrait{position:absolute;right:0;top:0;bottom:0;width:min(66vw,580px);filter:drop-shadow(-8px 0 0 #fff) drop-shadow(-20px 0 0 var(--red));animation:slam .45s cubic-bezier(.2,1.2,.3,1)}
.pimg{height:100%;background:var(--red);clip-path:polygon(24% 0,100% 0,100% 100%,0 100%)}
.pimg.fit{position:relative;overflow:hidden}
.pimg.fit::before{content:"";position:absolute;inset:-30px;background:var(--bg) center/cover;filter:blur(24px) brightness(.85) saturate(1.1)}
.pimg.fit img{position:relative;object-fit:contain;object-position:50% 50%;filter:drop-shadow(0 6px 18px rgba(0,0,0,.35))}
.pimg img{width:100%;height:100%;object-fit:cover;display:block}
header{animation:hdr 3.2s ease-in-out infinite;position:absolute;left:5vw;top:5vh;transform:rotate(-5deg);z-index:2;line-height:.9}
header small{display:block;font-size:1.6rem;color:var(--red);background:#fff;width:fit-content;padding:0 14px;transform:skew(-10deg)}
header b{font-weight:400;font-size:clamp(3.4rem,13vw,7rem);-webkit-text-stroke:7px #000;paint-order:stroke fill;text-shadow:6px 6px 0 var(--red)}
ul{position:absolute;left:5vw;top:55%;translate:0 -50%;list-style:none;padding:0;display:grid;gap:12px;width:min(90vw,540px);z-index:2}
.item{position:relative;display:grid;place-items:center;width:calc(100% - var(--ml));margin-left:var(--ml);border:0;background:none;font-size:clamp(1.5rem,6vw,2.5rem);white-space:nowrap;padding:16px 34px;cursor:pointer;transform:skew(var(--sk));transition:transform .2s}
.lt{position:relative;z-index:2;display:inline-flex;justify-content:center;align-items:center}
.ch{display:inline-block;color:#fff;transform:rotate(var(--r)) translateY(var(--y));-webkit-text-stroke:8px #000;paint-order:stroke fill;text-shadow:3px 3px 0 #000;transition:transform .2s}
.ch.sp{width:.45em}
.ch{animation:wob 2.6s ease-in-out infinite;animation-delay:calc(var(--k) * -140ms)}
@keyframes wob{50%{translate:0 -3px;rotate:1.5deg}}
@keyframes hdr{50%{translate:0 -6px}}
.pimg img{animation:kb 9s ease-in-out infinite alternate}
@keyframes kb{to{scale:1.07;translate:-1.5% -1%}}
.sub{animation:blink 1.6s ease-in-out infinite}
.item::before{content:"";position:absolute;inset:0;background:transparent;clip-path:polygon(0 44%,24% 6%,82% 0,100% 36%,82% 100%,18% 94%);z-index:0}
.item:hover:not(.on) .ch{transform:rotate(var(--r)) translateY(calc(var(--y) - 3px))}
.item.on{transform:skew(var(--sk)) scale(1.08)}
.item.on .ch{color:#000;-webkit-text-stroke:0;text-shadow:none;animation:jit .45s steps(1) infinite;animation-delay:calc(var(--k) * 35ms)}
@keyframes jit{50%{translate:0 -2px;rotate:2deg}}
.item.on::before{background:#fff;animation:wiggle .5s steps(1) infinite}
.item.on::after{content:"";position:absolute;inset:-7px -12px -7px 8px;background:var(--red);clip-path:polygon(0 44%,24% 6%,82% 0,100% 36%,82% 100%,18% 94%);z-index:-1;animation:wiggle .5s steps(1) infinite reverse}
.sub{display:block;margin:10px 0 0 calc(var(--ml,0px) + 40px);font-size:1rem;color:#fff;background:#000;width:fit-content;padding:2px 12px;transform:skew(-10deg)}
.hint{position:absolute;left:5vw;bottom:5vh;font-size:.95rem;opacity:.7;z-index:2}
/* ---------- phone: photo as a banner on top, title over its edge, the four options spread out below ---------- */
@media (max-width:700px){
  .menu{--ph:clamp(230px,38vh,380px);--ph:clamp(230px,38dvh,380px)}
  .portrait{left:0;right:0;bottom:auto;width:100%;height:var(--ph);filter:drop-shadow(0 6px 0 #fff) drop-shadow(0 14px 0 var(--red))}
  .pimg{clip-path:polygon(0 0,100% 0,100% 86%,0 100%)}
  .hint{display:none}
  header{left:5vw;top:calc(var(--ph) - 62px)}
  .portrait{z-index:1}
  header b{font-size:clamp(3.2rem,17vw,5rem)}
  ul{top:calc(var(--ph) + 74px);bottom:max(70px,calc(env(safe-area-inset-bottom) + 62px));translate:none;left:5vw;width:90vw;gap:0;align-content:space-evenly}
  li{position:relative}
  .item{font-size:clamp(1.3rem,6.2vw,1.9rem);padding:13px 16px;width:calc(100% - var(--ml) * .3);margin-left:calc(var(--ml) * .3)}
  .ch{-webkit-text-stroke:6px #000}
  .sub{position:absolute;left:calc(var(--ml,0px) * .3 + 26px);top:100%;margin:-8px 0 0;font-size:.85rem;z-index:3}
}
@media (max-width:700px) and (max-height:640px){
  header b{font-size:3rem}
  header{top:calc(var(--ph) - 52px)}
  .item{padding:9px 14px}
}
</style>
