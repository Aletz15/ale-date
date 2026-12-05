<script setup lang="ts">
// Persona-style calendar stamp (date + weekday + time of day). Lives in App.vue so it shows on every screen.
// corner 'left' = under the BACK button; 'right' = top-right (used on the menu, which has no BACK button).
import { config } from '../config'
defineProps<{ corner?: 'left' | 'right' }>()
const fe = config.fecha
</script>

<template>
  <div class="cal" :class="corner === 'right' ? 'r' : 'l'">
    <div class="num p5"><span>{{ fe.mes }}</span><i>/</i><span>{{ fe.dia }}</span>
      <svg class="sun" viewBox="0 0 60 60" aria-hidden="true"><g stroke="#000" stroke-width="3" stroke-linejoin="round"><circle cx="30" cy="30" r="11" fill="#fff"/><path fill="#fff" d="M30 3l4 11h-8zM30 57l-4-11h8zM3 30l11-4v8zM57 30l-11 4v-8zM11 11l11 4-7 7zM49 49l-11-4 7-7zM49 11l-4 11-7-7zM11 49l4-11 7 7z"/></g></svg>
    </div>
    <div class="wk p5">{{ fe.semana }}</div>
    <div class="mo lbl">{{ fe.momento }}</div>
  </div>
</template>

<style scoped>
.cal{position:fixed;z-index:3;pointer-events:none;animation:calin .5s .45s both cubic-bezier(.2,1.5,.4,1)}
.cal.l{left:16px;top:70px;transform-origin:left top}
.cal.r{right:clamp(64px,7vw,96px);top:18px;transform-origin:right top}
.cal.r .mo{margin-left:auto}
.cal.r .wk{margin-left:auto;display:block;width:fit-content}
@keyframes calin{from{scale:0;rotate:-14deg;opacity:0}}
.num{position:relative;display:block;width:fit-content;letter-spacing:-.06em;word-spacing:0;font-size:clamp(2.8rem,6vw,4.4rem);line-height:1;color:#fff;-webkit-text-stroke:7px #000;paint-order:stroke fill;text-shadow:5px 5px 0 var(--red);transform:rotate(-7deg);white-space:nowrap}
.num i{font-style:normal;margin:0 .04em}
.sun{position:absolute;left:100%;margin-left:14px;top:-10px;width:clamp(38px,5vw,58px);animation:turn 12s linear infinite}
@keyframes turn{to{rotate:360deg}}
.wk{display:inline-block;margin-top:2px;background:#fff;color:#000;padding:3px 22px 3px 16px;font-size:clamp(1rem,1.9vw,1.5rem);line-height:1.1;transform:rotate(-5deg) translate(8px,-6px);clip-path:polygon(0 100%,4% 6%,100% 0,95% 90%);box-shadow:4px 4px 0 #000}
.mo{display:block;width:fit-content;background:#000;color:#fff;padding:2px 16px;font-size:clamp(.85rem,1.4vw,1.1rem);transform:skewX(-12deg) translate(-4px,-2px);margin-top:4px}
@media (max-width:700px){
  /* phone: small and always in the top-right corner (the BACK button lives on the left) */
  .cal{scale:.6}
  .cal.l,.cal.r{left:auto;right:40px;top:max(6px,env(safe-area-inset-top));transform-origin:right top}
}
</style>
