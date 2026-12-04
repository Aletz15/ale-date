<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import { config } from '../config'
import { sfx, kissSfx, playSound } from '../audio'
import P5Text from './P5Text.vue'
import SkillFx from './SkillFx.vue'
import BeansTalk from './BeansTalk.vue'

type Skill = { name: string; desc: string; fx?: string; emoji?: string; to?: number; video?: string; sound?: string; talk?: { who: string; text: string } }

const emit = defineEmits<{ back: [] }>()
const rows = config.party.map((r) => ({ ...r, avatar: r.fotos[0], avFoco: r.foco[0] }))
const a = ref(0)

/* cover crop centered on the face: for each photo we compute the object-position that puts its focal point
   (config.foco) near the middle of the panel, whatever the screen shape (desktop panel or phone banner) */
const nat = reactive<Record<string, [number, number]>>({})
const box = reactive({ w: 0, h: 0 })
const pimg = ref<HTMLElement | null>(null)
let ro: ResizeObserver | undefined
function loaded(f: string, e: Event) { const i = e.target as HTMLImageElement; if (i.naturalWidth) nat[f] = [i.naturalWidth, i.naturalHeight] }
function axis(c: number, img: number, focus: number, target: number) { return img > c + 0.5 ? Math.min(1, Math.max(0, (c * target - focus * img) / (c - img))) : 0.5 }
function place(f: string, foco: number[] | undefined, cw = box.w, ch = box.h, tx = 0.56, ty = 0.42) {
  const n = nat[f]
  if (!n || !foco || !cw || !ch) return '50% 30%'
  const sc = Math.max(cw / n[0], ch / n[1])
  return `${axis(cw, n[0] * sc, foco[0] / 100, tx) * 100}% ${axis(ch, n[1] * sc, foco[1] / 100, ty) * 100}%`
}
const tab = ref<'items' | 'skills'>('items')
const sel = ref(0)
const cur = computed(() => rows[a.value])
// biggest list of any member: the menu always reserves this much room, so the layout never jumps when switching
const maxN = Math.max(...config.party.map((r) => Math.max(r.items.length, r.skills.length)))
// items are plain names; skills also have a short description
const list = computed<Skill[]>(() => (tab.value === 'items' ? cur.value.items.map((it) => (typeof it === 'string' ? { name: it, desc: '' } : { name: it.name, desc: '', sound: it.sound, talk: it.talk })) : cur.value.skills))
const picked = computed(() => list.value[sel.value])

/* carousel: the photos of the selected member change every 2 seconds (also on tap) */
const k = ref(0)
let flip: number | undefined
const SECONDS = 2
function arm() {
  clearInterval(flip)
  if (cur.value.fotos.length > 1) flip = window.setInterval(() => (k.value = (k.value + 1) % cur.value.fotos.length), SECONDS * 1000)
}
function swap() { if (cur.value.fotos.length > 1) { k.value = (k.value + 1) % cur.value.fotos.length; arm() } }
watch(a, () => { k.value = 0; sel.value = 0; arm() })
watch(tab, () => (sel.value = 0))

function set(i: number) { if (i !== a.value) { a.value = i; sfx(0.35) } }
function setTab(t: 'items' | 'skills') { if (t !== tab.value) { tab.value = t; sfx(0.35) } }
/* pressing a skill plays its effect once: the cat's video, the kiss between two party members, or a callout */
type Fx = { kind: 'sleep' | 'kiss' | 'skill'; name: string; desc: string; from: { nombre: string; foto: string; foco: number[] }; to?: { nombre: string; foto: string; foco: number[] }; emoji?: string; video?: string }
const fx = ref<Fx | null>(null)
const talk = ref<{ who: string; text: string } | null>(null)
const who = (i: number) => ({ nombre: rows[i].nombre, foto: rows[i].fotos[0], foco: rows[i].foco[0] })
function fire(i: number) {
  if (fx.value || talk.value) return
  const t = list.value[i]
  if (!t) return
  // items: only the ones with a sound react when tapped (Beans, More beans)
  if (tab.value !== 'skills') { if (t.sound) playSound(t.sound, 0.9); if (t.talk) talk.value = t.talk; return }
  if (t.sound) playSound(t.sound, 0.9)
  sfx(0.6)
  const kind = t.fx === 'sleep' ? 'sleep' : t.fx === 'kiss' && t.to != null ? 'kiss' : 'skill'
  if (kind === 'kiss') kissSfx()
  fx.value = { kind, name: t.name, desc: t.desc, from: who(a.value), to: t.to != null ? who(t.to) : undefined, emoji: t.emoji ?? '✨', video: t.video }
}
function pick(i: number) { if (i !== sel.value) { sel.value = i; sfx(0.2) } }
function onKey(e: KeyboardEvent) {
  if (fx.value || talk.value) return
  if (e.key === 'ArrowUp') set(Math.max(0, a.value - 1))
  if (e.key === 'ArrowDown') set(Math.min(rows.length - 1, a.value + 1))
  if (e.key === 'ArrowLeft') setTab('items')
  if (e.key === 'ArrowRight') setTab('skills')
  if (e.key === 'Escape') emit('back')
}
onMounted(() => {
  window.addEventListener('keydown', onKey); arm()
  const el = pimg.value
  if (el) { const m = () => { box.w = el.clientWidth; box.h = el.clientHeight }; m(); ro = new ResizeObserver(m); ro.observe(el) }
  el?.querySelectorAll('img').forEach((i) => { if (i.complete && i.naturalWidth) nat[(i as HTMLImageElement).getAttribute('src')!] = [i.naturalWidth, i.naturalHeight] })
})
onUnmounted(() => { ro?.disconnect(); clearInterval(flip); window.removeEventListener('keydown', onKey) })
</script>

<template>
  <div class="scene party">
    <button class="back" @click="emit('back')">Back</button>

    <div class="photo" @click="swap">
      <div class="pimg" ref="pimg">
        <!-- every photo of every member stays mounted and just cross-fades: nothing is re-created when switching -->
        <template v-for="(r, mi) in rows" :key="mi">
          <div v-for="(f, n) in r.fotos" :key="f" class="slide" :class="{ show: mi === a && n === k }">
            <img :src="f" alt="" :style="{ objectPosition: place(f, r.foco[n]) }" @load="loaded(f, $event)">
          </div>
        </template>
      </div>
    </div>

    <div class="col" :style="{ '--n': maxN, '--m': Math.ceil(maxN / 2) }">
      <ul>
        <li v-for="(r, i) in rows" :key="i" :class="{ on: i === a }" :style="{ '--i': i }" @mouseenter="set(i)" @click="set(i)">
          <div class="av"><img :src="r.avatar" alt="" :style="{ objectPosition: place(r.avatar, r.avFoco, 1, 1, 0.5, 0.45) }" @load="loaded(r.avatar, $event)"></div>
          <div class="role lbl">{{ r.rol }}</div>
          <div class="nm p5"><P5Text v-if="i === a" :text="r.nombre" :seed="i + 1" /><template v-else>{{ r.nombre }}</template></div>
          <div class="desc lbl"><span>{{ r.desc }}</span></div>
        </li>
      </ul>

      <!-- items / skills menu (Persona 5 style) -->
      <section class="inv">
        <div class="tabs lbl">
          <button :class="{ on: tab === 'items' }" @click="setTab('items')">Items</button>
          <button :class="{ on: tab === 'skills' }" @click="setTab('skills')">Skills</button>
          <img class="new" src="/img/new.webp" alt="">
        </div>
        <div class="rows" :key="a + tab">
          <div v-for="(t, i) in list" :key="i" class="row" :class="{ on: i === sel }" :style="{ '--i': i }" @mouseenter="pick(i)" @click="pick(i); fire(i)">
            <span class="mk"></span>
            <span class="tx">{{ t.name }}</span>
            <span class="tg lbl">{{ String(i + 1).padStart(2, '0') }}</span>
          </div>
        </div>
        <div class="info" :class="{ empty: !picked?.desc }" :key="a + tab + sel">
          <b class="lbl">{{ picked?.name }}</b>
          <em v-if="tab === 'skills'" class="hint lbl">Tap to use ▸</em>
          <p>{{ picked?.desc }}</p>
        </div>
      </section>
    </div>

    <BeansTalk v-if="talk" v-bind="talk" @close="talk = null" />
    <SkillFx v-if="fx" v-bind="fx" @close="fx = null" />
  </div>
</template>

<style scoped>
.party{overflow:hidden}
/* ---------- photo (desktop: right side) ---------- */
.photo{--pw:clamp(300px,46vw,640px);position:absolute;right:0;top:0;bottom:0;width:var(--pw);cursor:pointer;filter:drop-shadow(-8px 0 0 #fff) drop-shadow(-20px 0 0 var(--red));animation:slam .45s cubic-bezier(.2,1.2,.3,1)}
.pimg{position:relative;height:100%;background:#1a0004;clip-path:polygon(10% 0,100% 0,100% 100%,0 100%);overflow:hidden}
.slide{position:absolute;inset:0;opacity:0;transition:opacity .45s}
.slide.show{opacity:1}
.slide img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}

/* ---------- left column: member list + items/skills ---------- */
.col{--pw:clamp(300px,46vw,640px);--h:clamp(60px,9vh,88px);--rh:clamp(34px,5.4vh,48px);position:absolute;left:0;top:50%;translate:0 -50%;z-index:2;display:flex;flex-direction:column;gap:clamp(14px,3vh,28px);width:min(700px,calc(100vw - var(--pw,0px) + 40px))}
ul{list-style:none;padding:0;display:grid;gap:8px}
li{position:relative;height:var(--h);display:flex;align-items:center;gap:14px;padding-right:22px;margin-left:-24px;background:rgba(0,0,0,.88);transform:skewX(-14deg);cursor:pointer;animation:rowin .6s calc(var(--i) * .12s) both cubic-bezier(.2,1,.3,1);transition:background .2s,color .2s,transform .25s,margin .25s}
li>*{transform:skewX(14deg)}
li.on{background:#fff;color:#000;transform:skewX(-14deg) scale(1.04,1);transform-origin:left center;margin-left:0}
li.on::before{content:"";position:absolute;left:0;right:0;top:-7px;height:7px;background:var(--red);transform-origin:left;animation:bar .5s both}
@keyframes bar{from{transform:scaleX(0)}}
@keyframes rowin{from{translate:-120% 0;opacity:0}}
.av{width:var(--h);height:var(--h);flex:none;margin-left:34px;overflow:hidden;background:#222;clip-path:polygon(0 0,100% 0,88% 100%,0 100%)}
.av img{width:100%;height:100%;object-fit:cover;object-position:50% 25%;display:block}
li.on .av{animation:nod 1.2s ease-in-out infinite}
@keyframes nod{50%{translate:0 -4px}}
.role{width:84px;flex:none;font-size:1.05rem;color:var(--red);animation:blink 1.4s ease-in-out infinite}
.nm{flex:1;min-width:0;font-size:clamp(1.4rem,5.2vw,2.1rem);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.desc span{display:inline-block;border:2px solid currentColor;padding:3px 14px;font-size:1rem;white-space:nowrap}
li.on .desc span{background:var(--red);border-color:var(--red);color:#fff;animation:pop .35s cubic-bezier(.2,1.6,.4,1)}
@keyframes pop{from{scale:0}}

.inv{margin-left:22px;width:min(100% - 44px,560px);animation:slam .5s .25s both cubic-bezier(.2,1.2,.3,1)}
.tabs{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.tabs button{border:0;cursor:pointer;background:#000;color:#fff;padding:5px 30px;font-size:1.3rem;transform:skewX(-14deg);box-shadow:4px 4px 0 var(--red);transition:background .15s,color .15s}
.tabs button.on{background:#fff;color:#000}
.new{width:70px;margin-left:auto;rotate:6deg;pointer-events:none;animation:pulse 1.4s ease-in-out infinite}
@keyframes pulse{50%{scale:1.12}}
.rows{display:grid;gap:6px;align-content:start;min-height:calc(var(--n) * var(--rh) + (var(--n) - 1) * 6px)}
.row{display:flex;align-items:center;gap:14px;height:var(--rh);padding:0 16px 0 14px;background:rgba(0,0,0,.9);color:#fff;transform:skewX(-14deg);cursor:pointer;animation:invin .45s calc(var(--i) * .07s) both cubic-bezier(.2,1,.3,1);transition:background .15s,color .15s,margin .15s}
.row>*{transform:skewX(14deg)}
.row.on{background:#fff;color:#000;margin-left:-14px}
@keyframes invin{from{opacity:0}}
.mk{width:13px;height:13px;flex:none;background:var(--red);rotate:45deg;opacity:0}
.row.on .mk{opacity:1;animation:blink .8s steps(1) infinite}
.tx{flex:1;min-width:0;font-family:'Persona5Main','Anton',Impact,sans-serif;text-transform:uppercase;letter-spacing:.05em;font-size:clamp(1.05rem,2.4vh,1.4rem);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tg{flex:none;font-size:.95rem;background:#000;color:#fff;padding:1px 10px;border:1px solid #fff}
.row.on .tg{background:var(--red);border-color:var(--red)}
.info{margin-top:12px;background:#000;border:2px solid #fff;border-left:6px solid var(--red);padding:10px 16px 12px;transform:skewX(-6deg);animation:invin .35s both cubic-bezier(.2,1,.3,1);min-height:118px}
.info>*{transform:skewX(6deg)}
.info{position:relative}
.info b{display:block;color:var(--red);font-size:1.05rem}
.hint{position:absolute;right:14px;top:8px;font-style:normal;font-size:.8rem;color:#fff;background:var(--red);padding:1px 10px;animation:blink 1.2s ease-in-out infinite}
.row:active{filter:brightness(.85)}
.info p{margin-top:2px;font-size:clamp(.95rem,2.1vh,1.15rem);line-height:1.35}
.info.empty{visibility:hidden}

@media (min-width:901px) and (max-width:1100px){.role{display:none}}

/* ---------- phone: photo on top, list + menu below ---------- */
@media (max-width:900px){
  .party{display:flex;flex-direction:column;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch}
  .photo{position:relative;right:auto;top:auto;bottom:auto;width:100%;height:clamp(260px,44vh,460px);height:clamp(260px,44dvh,460px);flex:none;margin-bottom:20px;filter:drop-shadow(0 8px 0 #fff) drop-shadow(0 16px 0 var(--red))}
  .pimg{clip-path:none}
  .col{--pw:clamp(300px,46vw,640px);--h:56px;--rh:36px;position:relative;left:auto;top:auto;translate:none;width:100%;padding:0 12px max(24px,env(safe-area-inset-bottom));gap:16px;flex:none}
  ul{gap:6px}
  li{gap:8px;padding-right:14px;margin-left:-14px}
  li.on{margin-left:0}
  .av{margin-left:22px}
  .role{display:block;width:50px;font-size:.78rem;letter-spacing:.04em;line-height:1}
  li:not(.on) .desc{display:none}
  .nm{font-size:clamp(1.25rem,6vw,1.7rem)}
  .desc span{font-size:.75rem;padding:2px 8px}
  .inv{margin-left:0;width:100%}
  .tabs{margin-bottom:10px}
  .tabs button{font-size:1.1rem;padding:4px 24px}
  .new{width:56px}
  .rows{grid-template-columns:1fr 1fr;gap:5px;min-height:calc(var(--m) * var(--rh) + (var(--m) - 1) * 5px)}
  .row{padding:0 10px 0 10px;gap:8px}
  .row.on{margin-left:-8px}
  .tx{font-family:'Anton',Impact,sans-serif;letter-spacing:.06em;font-size:1rem}
  .tg{display:none}
  .info{margin-top:10px;min-height:112px;padding:8px 14px 10px}
  .info p{font-size:.95rem}
}
</style>
