export type WordCategory = 'animals' | 'vehicles' | 'everyday' | 'nature' | 'family';

export interface WordItem {
  id: string;
  word: string;
  letters: string[];
  phoneticParts: string[];
  category: WordCategory;
  emoji: string;
  color: string;
  bgTint: string;
  soundCue: 'meow' | 'woof' | 'honk' | 'sparkle' | 'pop' | 'oink' | 'buzz' | 'cluck' | 'chime' | 'boing';
  funPhrase: string;
  actionLabel: string;
  isCustom?: boolean;
  customAudioDataUrl?: string;
}

export interface PhonicItem {
  letter: string;
  soundText: string; // Display cue like "sss"
  spokenPhoneme: string; // Speech-friendly phoneme
  anchorWord: string;
  emoji: string;
  color: string;
  ukOrder: number;
}

export const CVC_WORDS: WordItem[] = [
  {
    id: 'cat',
    word: 'cat',
    letters: ['c', 'a', 't'],
    phoneticParts: ['kuh', 'ah', 'tuh'],
    category: 'animals',
    emoji: '🐱',
    color: '#FB8500',
    bgTint: '#FFF3E0',
    soundCue: 'meow',
    funPhrase: 'Meow! Happy cat!',
    actionLabel: 'Purr & Jump!',
  },
  {
    id: 'dog',
    word: 'dog',
    letters: ['d', 'o', 'g'],
    phoneticParts: ['duh', 'aw', 'guh'],
    category: 'animals',
    emoji: '🐶',
    color: '#D97706',
    bgTint: '#FEF3C7',
    soundCue: 'woof',
    funPhrase: 'Woof woof! Clever dog!',
    actionLabel: 'Wag & Bounce!',
  },
  {
    id: 'bus',
    word: 'bus',
    letters: ['b', 'u', 's'],
    phoneticParts: ['buh', 'uh', 'suh'],
    category: 'vehicles',
    emoji: '🚌',
    color: '#E63946',
    bgTint: '#FFE5E8',
    soundCue: 'honk',
    funPhrase: 'Beep beep! Big red bus!',
    actionLabel: 'Honk & Zoom!',
  },
  {
    id: 'sun',
    word: 'sun',
    letters: ['s', 'u', 'n'],
    phoneticParts: ['suh', 'uh', 'nuh'],
    category: 'nature',
    emoji: '☀️',
    color: '#F59E0B',
    bgTint: '#FFFBEB',
    soundCue: 'sparkle',
    funPhrase: 'Shine bright, warm sun!',
    actionLabel: 'Spin & Glow!',
  },
  {
    id: 'cup',
    word: 'cup',
    letters: ['c', 'u', 'p'],
    phoneticParts: ['kuh', 'uh', 'puh'],
    category: 'everyday',
    emoji: '🥤',
    color: '#0EA5E9',
    bgTint: '#E0F2FE',
    soundCue: 'pop',
    funPhrase: 'Slurp! Yummy cup!',
    actionLabel: 'Pop & Sip!',
  },
  {
    id: 'pig',
    word: 'pig',
    letters: ['p', 'i', 'g'],
    phoneticParts: ['puh', 'ih', 'guh'],
    category: 'animals',
    emoji: '🐷',
    color: '#EC4899',
    bgTint: '#FCE7F3',
    soundCue: 'oink',
    funPhrase: 'Oink oink! Pink pig!',
    actionLabel: 'Wiggle & Oink!',
  },
  {
    id: 'hat',
    word: 'hat',
    letters: ['h', 'a', 't'],
    phoneticParts: ['huh', 'ah', 'tuh'],
    category: 'everyday',
    emoji: '🎩',
    color: '#2563EB',
    bgTint: '#DBEAFE',
    soundCue: 'boing',
    funPhrase: 'Pop goes the magic hat!',
    actionLabel: 'Boing & Spin!',
  },
  {
    id: 'bug',
    word: 'bug',
    letters: ['b', 'u', 'g'],
    phoneticParts: ['buh', 'uh', 'guh'],
    category: 'nature',
    emoji: '🐞',
    color: '#EF4444',
    bgTint: '#FEE2E2',
    soundCue: 'buzz',
    funPhrase: 'Buzz buzz! Little red bug!',
    actionLabel: 'Fly & Buzz!',
  },
  {
    id: 'van',
    word: 'van',
    letters: ['v', 'a', 'n'],
    phoneticParts: ['vuh', 'ah', 'nuh'],
    category: 'vehicles',
    emoji: '🚐',
    color: '#10B981',
    bgTint: '#D1FAE5',
    soundCue: 'honk',
    funPhrase: 'Vroom vroom! Speedy van!',
    actionLabel: 'Vroom & Honk!',
  },
  {
    id: 'bed',
    word: 'bed',
    letters: ['b', 'e', 'd'],
    phoneticParts: ['buh', 'eh', 'duh'],
    category: 'everyday',
    emoji: '🛏️',
    color: '#6366F1',
    bgTint: '#E0E7FF',
    soundCue: 'chime',
    funPhrase: 'Cosy, bouncy bed!',
    actionLabel: 'Bounce!',
  },
  {
    id: 'fox',
    word: 'fox',
    letters: ['f', 'o', 'x'],
    phoneticParts: ['fuh', 'aw', 'eks'],
    category: 'animals',
    emoji: '🦊',
    color: '#EA580C',
    bgTint: '#FFEDD5',
    soundCue: 'boing',
    funPhrase: 'Boing! Clever orange fox!',
    actionLabel: 'Leap & Smile!',
  },
  {
    id: 'hen',
    word: 'hen',
    letters: ['h', 'e', 'n'],
    phoneticParts: ['huh', 'eh', 'nuh'],
    category: 'animals',
    emoji: '🐔',
    color: '#DC2626',
    bgTint: '#FEE2E2',
    soundCue: 'cluck',
    funPhrase: 'Cluck cluck! Friendly hen!',
    actionLabel: 'Flap & Cluck!',
  },
  {
    id: 'box',
    word: 'box',
    letters: ['b', 'o', 'x'],
    phoneticParts: ['buh', 'aw', 'eks'],
    category: 'everyday',
    emoji: '🎁',
    color: '#0D9488',
    bgTint: '#CCFBF1',
    soundCue: 'pop',
    funPhrase: 'Surprise! Pop open the box!',
    actionLabel: 'Pop Open!',
  },
  {
    id: 'jam',
    word: 'jam',
    letters: ['j', 'a', 'm'],
    phoneticParts: ['juh', 'ah', 'muh'],
    category: 'everyday',
    emoji: '🍓',
    color: '#E11D48',
    bgTint: '#FFE4E6',
    soundCue: 'sparkle',
    funPhrase: 'Yum yum! Sweet berry jam!',
    actionLabel: 'Wiggle & Yum!',
  },
  {
    id: 'bat',
    word: 'bat',
    letters: ['b', 'a', 't'],
    phoneticParts: ['buh', 'ah', 'tuh'],
    category: 'animals',
    emoji: '🦇',
    color: '#475569',
    bgTint: '#F1F5F9',
    soundCue: 'buzz',
    funPhrase: 'Flap flap! Cute little bat!',
    actionLabel: 'Flap Wings!',
  },
  {
    id: 'pot',
    word: 'pot',
    letters: ['p', 'o', 't'],
    phoneticParts: ['puh', 'aw', 'tuh'],
    category: 'everyday',
    emoji: '🍲',
    color: '#059669',
    bgTint: '#D1FAE5',
    soundCue: 'pop',
    funPhrase: 'Bubble bubble! Soup pot!',
    actionLabel: 'Bubble Pop!',
  },
];

// UK Letters & Sounds Phase 2 order (s, a, t, p, i, n, m, d, g, o, c, k, e, u, r, h, b, f)
export const PHONICS_ITEMS: PhonicItem[] = [
  { letter: 's', soundText: 's', spokenPhoneme: 'suh', anchorWord: 'sun', emoji: '☀️', color: '#F59E0B', ukOrder: 1 },
  { letter: 'a', soundText: 'a', spokenPhoneme: 'ah', anchorWord: 'apple', emoji: '🍎', color: '#EF4444', ukOrder: 2 },
  { letter: 't', soundText: 't', spokenPhoneme: 'tuh', anchorWord: 'tiger', emoji: '🐯', color: '#FB8500', ukOrder: 3 },
  { letter: 'p', soundText: 'p', spokenPhoneme: 'puh', anchorWord: 'pig', emoji: '🐷', color: '#EC4899', ukOrder: 4 },
  { letter: 'i', soundText: 'i', spokenPhoneme: 'ih', anchorWord: 'igloo', emoji: '🧊', color: '#0EA5E9', ukOrder: 5 },
  { letter: 'n', soundText: 'n', spokenPhoneme: 'nuh', anchorWord: 'nest', emoji: '🪺', color: '#10B981', ukOrder: 6 },
  { letter: 'm', soundText: 'm', spokenPhoneme: 'muh', anchorWord: 'moon', emoji: '🌙', color: '#6366F1', ukOrder: 7 },
  { letter: 'd', soundText: 'd', spokenPhoneme: 'duh', anchorWord: 'dog', emoji: '🐶', color: '#D97706', ukOrder: 8 },
  { letter: 'g', soundText: 'g', spokenPhoneme: 'guh', anchorWord: 'goat', emoji: '🐐', color: '#0D9488', ukOrder: 9 },
  { letter: 'o', soundText: 'o', spokenPhoneme: 'aw', anchorWord: 'octopus', emoji: '🐙', color: '#E11D48', ukOrder: 10 },
  { letter: 'c', soundText: 'c', spokenPhoneme: 'kuh', anchorWord: 'cat', emoji: '🐱', color: '#F97316', ukOrder: 11 },
  { letter: 'b', soundText: 'b', spokenPhoneme: 'buh', anchorWord: 'bus', emoji: '🚌', color: '#E63946', ukOrder: 12 },
  { letter: 'h', soundText: 'h', spokenPhoneme: 'huh', anchorWord: 'hat', emoji: '🎩', color: '#2563EB', ukOrder: 13 },
  { letter: 'u', soundText: 'u', spokenPhoneme: 'uh', anchorWord: 'umbrella', emoji: '☂️', color: '#06B6D4', ukOrder: 14 },
  { letter: 'f', soundText: 'f', spokenPhoneme: 'fuh', anchorWord: 'fox', emoji: '🦊', color: '#EA580C', ukOrder: 15 },
  { letter: 'e', soundText: 'e', spokenPhoneme: 'eh', anchorWord: 'egg', emoji: '🥚', color: '#EAB308', ukOrder: 16 },
];

export const PRAISE_PHRASES = [
  'Yay! You did it!',
  'Brilliant!',
  'Super star!',
  'Well done!',
  'Hooray! Amazing!',
  'High five!',
];

export function createCustomWord(wordText: string, emoji = '💛', customAudioDataUrl?: string): WordItem {
  const clean = wordText.trim().toLowerCase();
  const letters = clean.split('');
  return {
    id: `custom-${clean}-${Date.now()}`,
    word: clean,
    letters,
    phoneticParts: letters,
    category: 'family',
    emoji,
    color: '#EC4899',
    bgTint: '#FCE7F3',
    soundCue: 'sparkle',
    funPhrase: `Hooray! ${wordText.trim()}!`,
    actionLabel: 'Celebrate!',
    isCustom: true,
    customAudioDataUrl,
  };
}
