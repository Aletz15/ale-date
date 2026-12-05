<script setup lang="ts">
import { ref, computed, watchEffect, watch } from 'vue'
import { sfx, bgmPlay, bgmToggle, bgmOn, warmVideos } from './audio'
import { config } from './config'
import Gate from './components/Gate.vue'
import Menu from './components/Menu.vue'
import Dialogue from './components/Dialogue.vue'
import Player from './components/Player.vue'
import Party from './components/Party.vue'
import Ask from './components/Ask.vue'
import CalendarStamp from './components/CalendarStamp.vue'

type Scene = 'gate' | 'menu' | 'about' | 'music' | 'party' | 'ask'
const scene = ref<Scene>('gate')
const tKey = ref(0)
const showT = ref(false)
let busy = false
// Fondo en video por escena (archivos en public/video). Si un archivo no existe o falla, se usa el degradado.
const bgMap: Partial<Record<Scene, string>> = { about: '/video/starsred1.mp4', music: '/video/starsblack1.mp4' }
const failed = ref<string[]>([])
const bgSrc = computed(() => bgMap[scene.value] ?? '/video/main1.mp4')
const showBg = computed(() => !failed.value.includes(bgSrc.value))
function bgErr(e: Event) { const src = (e.target as HTMLVideoElement).getAttribute('src'); if (src && !failed.value.includes(src)) failed.value.push(src) }
watchEffect(() => { document.body.classList.toggle('has-bgv', showBg.value && !!bgMap[scene.value]); document.body.dataset.scene = scene.value })
watch(scene, (sc) => { if (sc === 'menu') setTimeout(() => warmVideos(config.songs.map((x) => x.video ?? '')), 1500) })
const colors = ['#0d0d0d', '#e60012', '#ffffff']

function go(s: Scene) {
  if (busy) return
  busy = true; sfx(); showT.value = true; tKey.value++
  setTimeout(() => (scene.value = s), 820)   // swap while every bar is covering the screen
  setTimeout(() => { showT.value = false; busy = false }, 1750)
}
function open() { bgmPlay(); go('menu') }
</script>

<template>
  <div class="bg">
    <video v-if="showBg" :key="bgSrc" class="bgv" :src="bgSrc" autoplay muted loop playsinline webkit-playsinline preload="auto" @error="bgErr"></video>
    <div class="shade"></div>
  </div>
  <Gate v-if="scene === 'gate'" @open="open" />
  <Menu v-else-if="scene === 'menu'" @pick="go" />
  <Dialogue v-else-if="scene === 'about'" @back="go('menu')" @finish="go('menu')" />
  <Player v-else-if="scene === 'music'" @back="go('menu')" />
  <Party v-else-if="scene === 'party'" @back="go('menu')" />
  <Ask v-else-if="scene === 'ask'" @back="go('menu')" />
  <CalendarStamp v-if="scene !== 'gate'" :key="scene" :corner="scene === 'menu' ? 'right' : 'left'" />
  <div v-if="showT" :key="tKey" class="trans">
    <div class="tr">
      <i v-for="n in 28" :key="n" :style="{ background: colors[n % 3], animationDelay: n * 0.012 + 's' }"></i>
    </div>
  </div>
  <button v-if="scene !== 'gate'" class="bgm" :class="{ on: bgmOn }" @click="bgmToggle">♪ {{ bgmOn ? 'ON' : 'OFF' }}</button>
</template>

<style>
/* capa de fondo: va aislada y SIEMPRE por debajo de las pantallas (.scene tiene z-index:2) */
.bg{position:fixed;inset:0;z-index:0;overflow:hidden;isolation:isolate;pointer-events:none}
.bgv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.shade{position:absolute;inset:0;background:linear-gradient(rgba(10,0,0,.3),rgba(10,0,0,.6))}
/* I LIKE YOU, MUSIC y ONE QUESTION: el fondo se oscurece con una capa que vive DENTRO de .bg,
   por debajo de la interfaz, así que los textos y paneles conservan todo su brillo */
body[data-scene=about] .shade,body[data-scene=music] .shade,body[data-scene=ask] .shade{display:block;background:rgba(0,0,0,.6)}
</style>
