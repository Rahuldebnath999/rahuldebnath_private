export interface ConstellationStar {
  id: string;
  roman: string;
  starName: string;
  /** Normalized SVG coordinates within viewBox "0 0 360 220" */
  x: number;
  y: number;
  /** Visual star magnitude (1 = brightest primary star, 0.65 = secondary) */
  mag: number;
  text: string;
}

export interface ConstellationDef {
  id: 'libra' | 'capricorn';
  name: string;
  subtitle: string;
  symbol: string;
  /** Pairs of star indices defining the constellation wireframe */
  edges: Array<[number, number]>;
  stars: ConstellationStar[];
}

/**
 * Libra (The Scales) — holds Wishes
 * Authentic balanced diamond & hanging scales silhouette.
 */
export const LIBRA_CONSTELLATION: ConstellationDef = {
  id: 'libra',
  name: 'Libra',
  subtitle: 'Wishes',
  symbol: '♎',
  edges: [
    [0, 1], // apex -> left beam
    [0, 2], // apex -> right beam
    [1, 2], // crossbar
    [1, 3], // left arm -> inner left pan
    [2, 4], // right arm -> inner right pan
    [3, 4], // lower balance line
    [3, 5], // left scale hang
    [4, 6], // right scale hang
  ],
  stars: [
    {
      id: 'libra-1',
      roman: 'I',
      starName: 'Zubeneschamali',
      x: 180,
      y: 34,
      mag: 1.0,
      text: 'I wish that we never become strangers again, no matter how much life changes around us.',
    },
    {
      id: 'libra-2',
      roman: 'II',
      starName: 'Zubenelgenubi',
      x: 92,
      y: 96,
      mag: 0.96,
      text: 'I wish to celebrate every New Year, birthday, and little milestone with you by my side.',
    },
    {
      id: 'libra-3',
      roman: 'III',
      starName: 'Brachium',
      x: 268,
      y: 96,
      mag: 0.88,
      text: 'I wish that all our dreams slowly turn into memories we create together.',
    },
    {
      id: 'libra-4',
      roman: 'IV',
      starName: 'Zubenelhakrabi',
      x: 126,
      y: 146,
      mag: 0.78,
      text: 'I wish to be the reason behind your smiles, your peace, and the little happiness in your everyday life.',
    },
    {
      id: 'libra-5',
      roman: 'V',
      starName: 'Upsilon Librae',
      x: 234,
      y: 146,
      mag: 0.76,
      text: 'I wish that distance, misunderstandings, and difficult days never become stronger than our love.',
    },
    {
      id: 'libra-6',
      roman: 'VI',
      starName: 'Sigma Librae',
      x: 86,
      y: 188,
      mag: 0.84,
      text: 'I wish that one day we look back at 2027 and smile, knowing it was the beginning of our forever.',
    },
    {
      id: 'libra-7',
      roman: 'VII',
      starName: 'Tau Librae',
      x: 274,
      y: 188,
      mag: 0.72,
      text: 'I wish to grow old with you, hold your hand through every chapter of life, and never run out of reasons to love you.',
    },
  ],
};

/**
 * Capricorn (The Sea-Goat) — holds Promises
 * Authentic sweeping V-shaped arrowhead/chevron silhouette.
 */
export const CAPRICORN_CONSTELLATION: ConstellationDef = {
  id: 'capricorn',
  name: 'Capricorn',
  subtitle: 'Promises',
  symbol: '♑',
  edges: [
    [0, 1], // Algedi -> Dabih
    [1, 8], // Dabih -> Psi Cap (left chest sweep)
    [8, 7], // Psi Cap -> Omega Cap (bottom point)
    [7, 6], // Omega Cap -> Zeta Cap (right bottom sweep)
    [6, 5], // Zeta Cap -> Iota Cap
    [5, 4], // Iota Cap -> Theta Cap
    [4, 3], // Theta Cap -> Nashira
    [3, 2], // Nashira -> Deneb Algedi (tail tip)
    [1, 4], // upper curve across shoulder
    [4, 2], // ridge to tail tip
  ],
  stars: [
    {
      id: 'cap-1',
      roman: 'I',
      starName: 'Algedi',
      x: 52,
      y: 52,
      mag: 0.92,
      text: 'I promise to never love you just for a season or a few beautiful years. I want to stay, grow old with you, and keep choosing you through every chapter of our lives. I want you to be my today, all my tomorrows, and my forever.',
    },
    {
      id: 'cap-2',
      roman: 'II',
      starName: 'Dabih',
      x: 78,
      y: 80,
      mag: 0.95,
      text: "I promise to never let you forget how precious you are to me. I'll adore your little habits, your silly moments, your imperfections, your smile, and every little thing that makes you who you are. I want you to feel like the most adored girl in this entire world.",
    },
    {
      id: 'cap-3',
      roman: 'III',
      starName: 'Deneb Algedi',
      x: 312,
      y: 66,
      mag: 1.0,
      text: 'I promise to grow alongside you, celebrate your achievements, support your dreams, and stand beside you when things get difficult. I want us to become stronger, wiser, happier, and more successful together, without ever making each other feel alone.',
    },
    {
      id: 'cap-4',
      roman: 'IV',
      starName: 'Nashira',
      x: 278,
      y: 94,
      mag: 0.84,
      text: "I promise to love you beyond beautiful words and special occasions. Even on ordinary days, when there's nothing extraordinary happening, I'll find little ways to remind you that my heart is still as deeply in love with you as ever.",
    },
    {
      id: 'cap-5',
      roman: 'V',
      starName: 'Theta Capricorni',
      x: 222,
      y: 92,
      mag: 0.78,
      text: 'I promise to give you a love where you never have to question your worth, hide your emotions, or pretend to be okay. You can be vulnerable, silly, emotional, or quiet with me. I want my presence to feel like home to you.',
    },
    {
      id: 'cap-6',
      roman: 'VI',
      starName: 'Iota Capricorni',
      x: 234,
      y: 136,
      mag: 0.76,
      text: "I promise to never let familiarity make me forget how lucky I am to have you. I'll keep making efforts, surprising you, listening to you, understanding you, and finding new ways to make you smile. I never want you to feel that you have stopped being special to me.",
    },
    {
      id: 'cap-7',
      roman: 'VII',
      starName: 'Zeta Capricorni',
      x: 212,
      y: 174,
      mag: 0.82,
      text: "I promise to dream of a future where we look back at these little beginnings and feel proud of how far we've come. I want to celebrate our successes, build our dreams, hold your hand through every uncertainty, and eventually look into your eyes knowing we made our forever happen.",
    },
    {
      id: 'cap-8',
      roman: 'VIII',
      starName: 'Omega Capricorni',
      x: 162,
      y: 192,
      mag: 0.78,
      text: "I promise to notice the little things about you that the world might overlook. I'll remember the things that make you happy, listen to even your smallest stories, admire your smallest achievements, and make you feel beautiful even on the days you don't see it yourself. I want to love every version of you, not just the easy ones.",
    },
    {
      id: 'cap-9',
      roman: 'IX',
      starName: 'Psi Capricorni',
      x: 112,
      y: 158,
      mag: 0.8,
      text: "I promise that as life takes us through different seasons, I'll never stop being excited about a future with you. From our smallest plans to our biggest dreams, I want to build everything hand in hand with you. I want to look beside me after every achievement and find you there, knowing that my greatest success will always be having you in my life.",
    },
  ],
};

export const ALL_CONSTELLATIONS: ConstellationDef[] = [
  LIBRA_CONSTELLATION,
  CAPRICORN_CONSTELLATION,
];
