/**
 * What the birds say on the level select screen. The pigeon is always there, and every bonus bird joins once found.
 *
 * Line `n` of voice `v` is recorded as `src/assets/audio/voice/hello-<v>-<n>.mp3`, counting from 1.
 * A line with no recording still shows in the bubble, with a coo. Never hint at where a bird is hiding.
 */
export type BirdVoice = 'pigeon' | 'posh' | 'tired' | 'cockney' | 'mum';

export const GREETINGS: Record<BirdVoice, string[]> = {
  pigeon: [
    "Back again? Have you no fucking friends?",
    "Pick a level. I'll be in it. Ignoring you.",
    "Oh look, it's the finger that couldn't.",
    "Go on, choose one. I haven't got all day. I have, but still.",
    "All these levels and not one of them has a chair for me.",
    "I'd wish you luck, but I don't give a flying one.",
    "Those other birds? Hired help. I'm the talent.",
    "You found me last time. I let you. Shut up.",
  ],
  posh: [
    "Good heavens. They let you back in.",
    "Do choose something. One's getting bored.",
    "I was found once. Ghastly business.",
    "Wipe your fingers first. They're filthy.",
    "I don't swear. But you are testing me, you utter arse.",
    "The pigeon? We don't speak. He's common as muck.",
    "Select a level, would you? There's a good peasant.",
    "I have a title, you know. It's Bastard. Lord Bastard.",
  ],
  tired: [
    "Oh. Hello. Whatever.",
    "I've been stood here for hours. No one brought snacks.",
    "Pick one. They all end in shouting.",
    "I'm not angry. I'm just very, very tired.",
    "Statistically, you'll miss. A lot.",
    "I used to have dreams. Now I've got this.",
    "Is it home time yet? No? Fuck.",
    "Take your time. My life's basically over.",
  ],
  cockney: [
    "Oi oi! Look who's crawled back!",
    "Pick a bloody level before I pick one for ya!",
    "What you looking at? The levels are down there, you melt!",
    "I'll have you know I was hiding beautifully!",
    "Come on, chop chop! I'm bursting for a wee!",
    "You call that tapping? My nan taps harder than that!",
    "Don't you dare tell that pigeon I'm here. He owes me a tenner!",
    "Right, shoes off, phone up, let's fucking have it!",
  ],
  mum: [
    "Hello, love. You look bloody awful.",
    "Have you eaten? You can't find birds on an empty stomach.",
    "Ooh, have a go at that one. It's filthy.",
    "I'm not saying you're slow, love. I'm just thinking it.",
    "Sit up straight. You'll squint yourself daft.",
    "You found me fair and square. I've still not forgiven you.",
    "Mind your language in there. Fucking disgraceful, it is.",
    "Go on, one more level. Then bed. I mean it.",
  ],
};

/** The pigeon already has a few level openers that suit this screen just as well. */
export const PIGEON_OPENERS = [
  { text: "Oh good. It's you again.", file: 'start-4' },
  { text: "Right, let's watch you balls this up.", file: 'start-5' },
  { text: 'Nothing better to do? Me neither.', file: 'start-7' },
];

/** Lines that only make sense once the player has finished a level. */
export const NEEDS_HISTORY = ['hello-pigeon-1', 'hello-pigeon-3', 'hello-pigeon-8', 'start-4'];

/** Bonus birds by artwork name, less the `bird-` prefix and any ending. Birds not listed are `tired`, which suits most of their faces. */
const VOICES: Record<Exclude<BirdVoice, 'pigeon' | 'tired'>, string[]> = {
  posh: [
    'parakeet', 'magpie', 'jackdaw', 'goose', 'panto-1', 'gallery-1', 'gallery-3', 'spaceport-3', 'driving-test-1', 'driving-test-3', 'tax-deadline-2',
    'pub-quiz-1', 'casino-1', 'casino-2', 'speed-dating-3', 'karaoke-3', 'wedding-1', 'aquarium-3', 'tattoo-2', 'brunch-2', 'ferry-fiasco-2',
    'waiting-room-2', 'rail-1', 'black-friday-3', 'walk-of-shame-3', 'club-toilets-2', 'supermarket-2',
  ],
  cockney: [
    'robin', 'gull', 'protester', 'showoff', 'fancier', 'geometric', 'black-friday-1', 'black-friday-2', 'hen-do-1', 'hen-do-2', 'car-boot-1', 'car-boot-2',
    'kebab-1', 'kebab-2', 'karaoke-2', 'speed-dating-1', 'bingo-3', 'waiting-room-1', 'gym-1', 'gym-2', 'tattoo-1', 'launderette-1', 'moving-day-1',
    'halloween-3', 'club-toilets-3', 'supermarket-1', 'tech-party-1', 'pub-quiz-2',
  ],
  mum: [
    'woodpigeon', 'wing-wave', 'bingo-1', 'bingo-2', 'panto-2', 'launderette-3', 'launderette-2', 'bedtime-1', 'bedtime-3', 'wedding-3', 'hen-do-3',
    'moving-day-3', 'spaceport-2', 'brunch-1', 'brunch-3', 'supermarket-3', 'gym-3', 'pub-quiz-3', 'walk-of-shame-2', 'karaoke-1', 'speed-dating-2',
    'rail-2', 'tax-deadline-3', 'club-toilets-1', 'car-boot-3', 'aquarium-1',
  ],
};

export function voiceOf(artwork: string): BirdVoice {
  const key = artwork.replace(/^bird-/, '').replace(/\.\w+$/, '');
  return (Object.keys(VOICES) as (keyof typeof VOICES)[]).find(voice => VOICES[voice].includes(key)) ?? 'tired';
}
