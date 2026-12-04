<script setup lang="ts">
import { computed } from 'vue'
// Texto estilo Persona 5: cada letra con su inclinación y un temblor "paso a paso" continuo.
const props = withDefaults(defineProps<{ text: string; seed?: number }>(), { seed: 0 })
const words = computed(() => {
  let k = 0
  return props.text.split(' ').map((w) => [...w].map((c) => {
    const i = k++
    return { c, r: (((props.seed * 37 + i * 53) % 7) - 3) * 0.9, y: (((props.seed * 17 + i * 29) % 5) - 2) * 1.5, k: i }
  }))
})
</script>

<template>
  <span class="p5t" :aria-label="text"><template v-for="(w, wi) in words" :key="wi"><span class="w" aria-hidden="true"><span v-for="(ch, ci) in w" :key="ci" class="c" :style="{ '--r': ch.r + 'deg', '--y': ch.y + 'px', '--k': ch.k }">{{ ch.c }}</span></span>{{ wi < words.length - 1 ? ' ' : '' }}</template></span>
</template>

<style scoped>
.w{display:inline-block;white-space:nowrap}
.c{display:inline-block;transform:rotate(var(--r)) translateY(var(--y));animation:p5j 1.1s steps(1) infinite;animation-delay:calc(var(--k) * -83ms)}
@keyframes p5j{0%{translate:0 0;rotate:0deg}25%{translate:0 -2px;rotate:1.8deg}50%{translate:1px 1px;rotate:-1.5deg}75%{translate:0 -1px;rotate:.8deg}}
</style>
