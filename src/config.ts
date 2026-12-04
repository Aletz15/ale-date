// ✏️ EDIT EVERYTHING HERE
export const config = {
  nombre: 'ALE',
  tuNombre: 'ALEX',
  // each text is a "dialogue line" like in the game
  dialogo: [
    "Hi ALE. First of all, don't panic: this is not a robbery... well, maybe a tiny bit.",
    "I like you. I like you a lot, and I've been wanting to tell you for a while.",
    'I love your laugh, the way you are, and how any day gets better when you are around.',
    'I really enjoy spending time with you. I always want a little more.',
    'So I made this. Go to the music, listen to the song I picked for you... and then I have one question.',
  ],
  // video: '/video/cancion1.mp4' (in public/video) plays with picture and sound.
  // src: '/audio/cancion1.mp3' (in public/audio). Empty = playback is only simulated.
  songs: [
    { titulo: 'FROM THE START', artista: 'GOODKID', dur: 215, emoji: '💘', src: '', video: '/video/cancion1.mp4', nota: 'This song says it better than I do.' },
  ],

  // skills: fx 'sleep' plays a video, fx 'kiss' = cut-in between two party members (to = their index in party), emoji = callout when pressed.
  // foco: where the face is in each photo as [x%, y%] (the crop is centered on it). fotos: carousel images (they change every 2s, first one is the avatar). items / skills: the menu in PARTY.
  party: [
    { rol: 'LEADER', nombre: 'A CAT', desc: 'Just a Cat',
      fotos: ['/fotos/acat1.webp', '/fotos/acat2.webp', '/fotos/acat3.webp', '/fotos/acat4.webp', '/fotos/acat5.webp', '/fotos/acat6.webp', '/fotos/acat7.webp'],
      foco: [[58, 38], [35, 48], [46, 50], [54, 42], [46, 52], [65, 47], [47, 50]],
      items: ['Whiskas', 'Water', { name: 'Beans', sound: '/audio/beans.mp3', talk: { who: 'A CAT', text: 'B-Beans?' } }, { name: 'More beans', sound: '/audio/more-beans.mp3', talk: { who: 'A CAT', text: 'M-More beans?!' } }],
      skills: [
        { name: 'Sleep 72 hours', fx: 'sleep', video: '/video/acatzzz.mp4', desc: 'Naps for three days straight. Fully restores HP and ignores every alarm.' },
        { name: 'Meow one time', emoji: '🐱', sound: '/audio/acatmeow.mp3', desc: 'One perfectly timed meow. Gets exactly what it wants.' },
      ] },
    { rol: 'PARTY', nombre: 'ALE', desc: 'Cute girl',
      fotos: ['/fotos/alereal.webp', '/fotos/alereal2.webp', '/fotos/alereal3.webp', '/fotos/alereal4.webp'],
      foco: [[58, 43], [52, 50], [68, 45], [30, 43]],
      items: ['A Cat', 'Tablet', 'Bag', 'PlayStation 5'],
      skills: [
        { name: 'Play games', emoji: '🎮', desc: 'Locks in with the controller. Time stops and snacks become optional.' },
        { name: 'Draw', emoji: '✏️', desc: 'Turns a blank page into something cute. Boosts the whole team\'s mood.' },
        { name: 'Run', emoji: '💨', desc: 'Sprints away at top speed. Perfect for dodging chores and awkward moments.' },
        { name: 'Kiss Alex', fx: 'kiss', to: 2, desc: 'A sweet little kiss. Restores Alex\'s HP and makes him blush.' },
        { name: 'Watch TikTok', emoji: '📱', desc: 'Just five more minutes... Completely loses track of time.' },
      ] },
    { rol: 'PARTY', nombre: 'ALEX', desc: 'Crazy boy',
      fotos: ['/fotos/alexreal.webp', '/fotos/alexreal2.webp', '/fotos/alexreal3.webp', '/fotos/alexreal4.webp', '/fotos/alexreal5.webp', '/fotos/alexreal6.webp'],
      foco: [[50, 40], [50, 40], [50, 30], [58, 32], [47, 45], [46, 40]],
      items: ['Wallet', 'Coins', 'Switch 2'],
      skills: [
        { name: 'Eat x10', emoji: '🍔', desc: 'Eats ten times in a single day. Hunger level: never satisfied.' },
        { name: 'Watch TikTok', emoji: '📱', desc: 'Endless scrolling. Time vanishes and the battery drains fast.' },
        { name: 'Cough', emoji: '🤧', desc: 'A sudden coughing fit. Surprises everyone nearby.' },
        { name: 'Kiss Ale', fx: 'kiss', to: 1, desc: 'A sweet kiss for Ale. Restores her HP and makes her smile.' },
      ] },
  ],
  // after the last dialogue line: Ale answers with one of these (Persona-style reply menu) and Alex replies to what she picked.
  // `seguir` = Ale gets a second menu after Alex's reply (each option has its own Alex answer). Without `seguir`, Alex's reply ends the scene.
  respuesta: {
    foto: '/fotos/alereal.webp', foco: [58, 43], // Ale's portrait on the right panel
    opciones: [
      { texto: "I'll check them out", alex: 'I hope you like it. See you soon...' },
      { texto: "I'm so excited!", alex: "I'm so excited too, enjoy my little gift!" },
      { texto: '...', alex: "Speechless, huh? Maybe you're just nervous.",
        seguir: [
          { texto: 'Yeah, a little', alex: "Well, don't worry. Let's take a look at what I prepared for you!" },
          { texto: 'Not at all', alex: "Well, don't worry. Let's take a look at what I prepared for you!" },
        ] },
    ],
  },
  // calendar stamp shown in the reply scene
  fecha: { mes: 12, dia: 6, semana: 'Sunday', momento: 'Afternoon' },
  pregunta: 'Would you like to be my girlfriend?',
  final: 'YOU STOLE MY HEART!',
  final2: 'Best decision of your life!',   // Alex's bubble on the YES screen (the 💕 is added in Ask.vue)
  // Alex's reactions when ALE hovers / taps the No button (random, never the same twice in a row)
  noLineas: ['Noooooo?!', 'Whyyyyy?', 'Wait, what?!', 'Don\'t do this to me...', 'Right in the heart!', 'Come on, ALE!', 'Noooooooo!', 'Why are you like this?', 'Pleaseee?', 'We had something!', 'That hurts...'],
}
