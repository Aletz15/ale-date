<script setup lang="ts">
// Persona-5 style speech bubble for a character standing on the RIGHT: white name tag + jagged black bubble,
// the tail points to the RIGHT (towards the speaker). Mirrored version of the BeansTalk bubble.
import { computed } from 'vue'
const props = defineProps<{ who: string; text: string; seed?: number }>()

function letters(s: string, seed: number) {
  const rnd = (n: number) => { const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x) }
  let k = 0
  // grouped by word so a word never breaks across two lines
  return s.split(' ').map((w) => [...w].map((c) => { const i = k++; return { c, r: (rnd(i) - 0.5) * 9, y: (rnd(i + 40) - 0.5) * 3, s: 0.97 + rnd(i + 80) * 0.12 } }))
}
const whoL = computed(() => letters(props.who, 7))
const textL = computed(() => letters(props.text, props.seed ?? 3))
</script>

<template>
  <div class="say">
    <div class="tagw"><div class="tag p5">
      <span v-for="(w, wi) in whoL" :key="wi" class="wd"><i v-for="(l, n) in w" :key="n" class="lt" :style="{ transform: `translateY(${l.y}px) rotate(${l.r}deg) scale(${l.s})` }">{{ l.c }}</i></span>
    </div></div>
    <div class="bubw"><div class="bub"><span class="p5 line">
      <span v-for="(w, wi) in textL" :key="wi" class="wd"><i v-for="(l, n) in w" :key="n" class="lt" :style="{ transform: `translateY(${l.y}px) rotate(${l.r}deg) scale(${l.s})` }">{{ l.c }}</i></span>
      <slot />
    </span></div></div>
  </div>
</template>

<style scoped>
.say{display:grid;justify-items:end;pointer-events:none}
.tagw{filter:drop-shadow(5px 5px 0 #000);margin-right:5%;z-index:2;animation:pop .3s both cubic-bezier(.2,1.6,.4,1);transform-origin:right bottom}
.tag{background:#fff;color:#000;padding:10px 54px 10px 46px;font-size:clamp(1.1rem,2.6vw,1.8rem);line-height:1;clip-path:polygon(0 100%,7% 14%,100% 0,95% 74%,34% 100%);transform:rotate(-5deg)}
.bubw{margin-top:-10px;width:100%;filter:drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(8px 8px 0 #000);animation:pop .35s .08s both cubic-bezier(.2,1.5,.4,1);transform-origin:right center}
.bub{background:#0d0d0d;color:#fff;min-height:clamp(84px,14vh,130px);display:flex;align-items:center;padding:16px 16% 16px 28px;
  clip-path:polygon(100% 52%,91% 34%,94% 16%,83% 0,0 6%,0 100%,85% 100%,92% 84%,90% 70%)}
.line{font-size:clamp(1.5rem,3.6vw,2.8rem);line-height:1.05;transform:rotate(-1.5deg);animation:shake .13s .4s 4 alternate both}
.lt{display:inline-block;font-style:normal;letter-spacing:.14em}
.wd{display:inline-block;white-space:nowrap;margin-right:.35em}
@keyframes pop{from{transform:scale(0) rotate(10deg);opacity:0}}
@keyframes shake{to{translate:3px -2px}}
@media (max-width:700px){
  .tag{font-size:1rem;padding:8px 38px 8px 30px}
  .bub{padding:14px 15% 14px 16px;min-height:78px}
  .line{font-size:clamp(1.05rem,4.8vw,1.45rem);line-height:1.35}
  .lt{letter-spacing:.06em}
  .wd{margin-right:.4em}
}
</style>
