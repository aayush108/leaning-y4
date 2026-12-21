import type {
  AffixItem,
  GrammarQuestion,
  HomophoneItem,
  ReadingPassage,
  SpellingWordItem,
} from '../types';
import { shuffleChoices } from '../utils/shuffle';
import { EXTRA_GRAMMAR_QUESTIONS } from './extraHumanities';
import { EXTRA_SPELLING_WORDS } from './extraScience';

const BASE_GRAMMAR_QUESTIONS: GrammarQuestion[] = [
  // Fronted Adverbials (comma-tap & multiple-choice)
  {
    id: 'fa-1',
    skill: 'fronted-adverbials',
    mode: 'comma-tap',
    prompt: 'Tap the gap where the comma belongs after the fronted adverbial:',
    words: ['Before', 'the', 'final', 'whistle', 'Lionel', 'Messi', 'passed', 'to', 'his', 'teammate.'],
    correctGapIndex: 3,
    coachTip:
      '"Before the final whistle" tells us WHEN Messi passed. Put a comma straight after a fronted adverbial!',
  },
  {
    id: 'fa-2',
    skill: 'fronted-adverbials',
    mode: 'comma-tap',
    prompt: 'Tap the gap where the comma belongs after the fronted adverbial:',
    words: ['At', 'the', 'Bernabéu', 'stadium', 'Kylian', 'Mbappé', 'sprinted', 'towards', 'goal.'],
    correctGapIndex: 3,
    coachTip:
      '"At the Bernabéu stadium" tells us WHERE Mbappé sprinted. Put the comma after the complete fronted adverbial, "stadium".',
  },
  {
    id: 'fa-3',
    skill: 'fronted-adverbials',
    mode: 'comma-tap',
    prompt: 'Tap the gap where the comma belongs after the fronted adverbial:',
    words: ['Deep', 'inside', 'the', 'packed', 'stadium', 'the', 'crowd', 'began', 'to', 'roar.'],
    correctGapIndex: 4,
    coachTip:
      '"Deep inside the packed stadium" tells us WHERE the roar happened. Place the comma after "stadium".',
  },
  {
    id: 'fa-4',
    skill: 'fronted-adverbials',
    mode: 'multiple-choice',
    prompt: 'Choose the sentence with the fronted adverbial punctuated accurately:',
    options: [
      'Every Saturday morning, David Beckham practises his free kicks.',
      'Every Saturday, morning David Beckham practises his free kicks.',
      'Every Saturday morning David Beckham, practises his free kicks.',
      'Every, Saturday morning David Beckham practises his free kicks.',
    ],
    correctIndex: 0,
    coachTip:
      'Keep the whole time phrase "Every Saturday morning" together, then add one comma before the main clause.',
  },
  {
    id: 'fa-5',
    skill: 'fronted-adverbials',
    mode: 'multiple-choice',
    prompt: 'Which fronted adverbial of MANNER fits best? "___, the goalkeeper dived to catch the ball."',
    options: [
      'Without hesitation',
      'Under the bench',
      'Last Tuesday',
      'In the dressing room',
    ],
    correctIndex: 0,
    coachTip:
      'An adverbial of manner explains HOW someone did something. "Without hesitation" describes how the keeper dived!',
  },

  // Direct Speech & Inverted Commas
  {
    id: 'ds-1',
    skill: 'direct-speech',
    mode: 'multiple-choice',
    prompt: 'Which matchday quote is punctuated accurately with inverted commas?',
    options: [
      '"Pass the ball to the wing!" shouted Captain Sam.',
      '"Pass the ball to the wing"! shouted Captain Sam.',
      '"Pass the ball to the wing! shouted Captain Sam."',
      'Pass the ball to the wing! "shouted Captain Sam."',
    ],
    correctIndex: 0,
    coachTip:
      'Wrap only the spoken words in inverted commas, and keep the exclamation mark INSIDE the closing speech marks.',
  },
  {
    id: 'ds-2',
    skill: 'direct-speech',
    mode: 'multiple-choice',
    prompt: 'Pick the correctly punctuated dialogue when the speaker comes FIRST:',
    options: [
      'The coach whispered, "Keep your eyes on the ball."',
      'The coach whispered "Keep your eyes on the ball".',
      'The coach whispered, "keep your eyes on the ball."',
      'The coach, whispered "Keep your eyes on the ball."',
    ],
    correctIndex: 0,
    coachTip:
      'Put a comma after the reporting verb ("whispered,"), start the spoken sentence with a capital letter, and put the full stop inside the speech marks.',
  },
  {
    id: 'ds-3',
    skill: 'direct-speech',
    mode: 'multiple-choice',
    prompt: 'Which sentence correctly punctuates a spoken question?',
    options: [
      '"Are you ready for extra time?" asked the referee.',
      '"Are you ready for extra time?", asked the referee.',
      '"Are you ready for extra time"? asked the referee.',
      '"Are you ready for extra time." asked the referee?',
    ],
    correctIndex: 0,
    coachTip:
      'A question mark stays inside the inverted commas, and you do NOT add an extra comma after it.',
  },
  {
    id: 'ds-4',
    skill: 'direct-speech',
    mode: 'multiple-choice',
    prompt: 'Spot the winning direct speech sentence:',
    options: [
      '"We won the cup!" cheered the whole squad.',
      '"We won the cup"! cheered the whole squad.',
      '"we won the cup!" cheered the whole squad.',
      '"We won the cup," cheered "the whole squad."',
    ],
    correctIndex: 0,
    coachTip:
      'Always begin direct speech with a capital letter and place punctuation inside the closing inverted commas.',
  },

  // Possessive Apostrophes (Singular, Regular Plural, Irregular Plural)
  {
    id: 'ap-1',
    skill: 'apostrophes',
    mode: 'multiple-choice',
    prompt: 'The boots belong to ALL ELEVEN players on the team. Which is correct?',
    options: [
      "The players' boots were covered in mud.",
      "The player's boots were covered in mud.",
      "The players's boots were covered in mud.",
      "The players boots' were covered in mud.",
    ],
    correctIndex: 0,
    coachTip:
      'For a regular plural noun already ending in -s (players), put the apostrophe AFTER the s: players\'.',
  },
  {
    id: 'ap-2',
    skill: 'apostrophes',
    mode: 'multiple-choice',
    prompt: 'The shin pads belong to a group of CHILDREN (irregular plural). Which is correct?',
    options: [
      "The children's shin pads are in the kit bag.",
      "The childrens' shin pads are in the kit bag.",
      "The childrens shin pads' are in the kit bag.",
      "The child's shin pads are in the kit bag.",
    ],
    correctIndex: 0,
    coachTip:
      '"Children" is already plural without an s! Just like singular nouns, add apostrophe + s: children\'s.',
  },
  {
    id: 'ap-3',
    skill: 'apostrophes',
    mode: 'multiple-choice',
    prompt: 'Only ONE goalkeeper owns these gloves. Which sentence is accurate?',
    options: [
      "The goalkeeper's gloves gripped the wet ball.",
      "The goalkeepers' gloves gripped the wet ball.",
      "The goalkeepers gloves' gripped the wet ball.",
      "The goalkeeper gloves' gripped the wet ball.",
    ],
    correctIndex: 0,
    coachTip:
      'When ONE owner ends without s, add apostrophe + s: goalkeeper\'s.',
  },
  {
    id: 'ap-4',
    skill: 'apostrophes',
    mode: 'multiple-choice',
    prompt: 'Several dogs ran onto the training pitch leaving muddy paw prints. Whose paw prints?',
    options: [
      "The dogs' paw prints covered the penalty spot.",
      "The dog's paw prints covered the penalty spot.",
      "The dogs's paw prints covered the penalty spot.",
      "The dogs paw's prints covered the penalty spot.",
    ],
    correctIndex: 0,
    coachTip:
      'Because there are several dogs (plural ending in s), put the apostrophe after the s: dogs\'.',
  },

  // Standard English Verb Forms
  {
    id: 'se-1',
    skill: 'standard-english',
    mode: 'multiple-choice',
    prompt: 'VAR Check! Fix the spoken slip into Standard English:',
    sentence: 'After the match, we ___ exhausted but proud.',
    options: ['were', 'was', 'been', 'is'],
    correctIndex: 0,
    coachTip:
      'In Standard English, always pair "we", "you", and "they" with "were" (never "we was").',
  },
  {
    id: 'se-2',
    skill: 'standard-english',
    mode: 'multiple-choice',
    prompt: 'Choose the Standard English form to complete the striker’s interview:',
    sentence: 'I ___ all my sprint drills before breakfast.',
    options: ['did', 'done', 'does', 'doed'],
    correctIndex: 0,
    coachTip:
      'Use "I did" on its own. "Done" only goes with a helper verb like "have done" or "had done".',
  },
  {
    id: 'se-3',
    skill: 'standard-english',
    mode: 'multiple-choice',
    prompt: 'Spot the Standard English sentence:',
    options: [
      'The defender should have cleared the ball earlier.',
      'The defender should of cleared the ball earlier.',
      'The defender shoulda cleared the ball earlier.',
      'The defender must of cleared the ball earlier.',
    ],
    correctIndex: 0,
    coachTip:
      'Always write "should have" (or "should\'ve"), never "should of"!',
  },
  {
    id: 'se-4',
    skill: 'standard-english',
    mode: 'multiple-choice',
    prompt: 'Choose the Standard English sentence (present perfect vs past):',
    options: [
      'He has already scored two goals this season.',
      'He have already scored two goals this season.',
      'He already score two goals this season.',
      'He has already score two goals this season.',
    ],
    correctIndex: 0,
    coachTip:
      'With "he", "she", or "it", use "has" + past participle ("has scored") for the present perfect tense.',
  },

  // Expanded Noun Phrases, Pronouns & Conjunctions
  {
    id: 'ec-1',
    skill: 'expanded-clauses',
    mode: 'multiple-choice',
    prompt: 'Which option turns "the boots" into a rich Year 4 EXPANDED NOUN PHRASE (with adjectives + prepositional phrase)?',
    options: [
      'the neon-green football boots with silver studs',
      'the boots',
      'the boots kicked',
      'quickly boots',
    ],
    correctIndex: 0,
    coachTip:
      'An expanded noun phrase adds modifiers BEFORE the noun ("neon-green football") and a prepositional phrase AFTER ("with silver studs").',
  },
  {
    id: 'ec-2',
    skill: 'expanded-clauses',
    mode: 'multiple-choice',
    prompt: 'Pick the best subordinating conjunction to link contrasting ideas:',
    sentence: '___ Brazil had won the World Cup before, every new tournament still brought surprises.',
    options: ['Although', 'Because', 'Then', 'And'],
    correctIndex: 0,
    coachTip:
      '"Although" introduces a contrast (it rained, YET the match still went ahead).',
  },
  {
    id: 'ec-3',
    skill: 'expanded-clauses',
    mode: 'multiple-choice',
    prompt: 'Avoid repetition! Choose the best pronoun to replace "the trophy" in the second sentence:',
    sentence: 'Pelé lifted the gleaming trophy. Everyone cheered as he held ___ high.',
    options: ['it', 'them', 'her', 'its'],
    correctIndex: 0,
    coachTip:
      'Using the singular object pronoun "it" avoids repeating "the gleaming trophy" and improves cohesion.',
  },
  {
    id: 'ec-4',
    skill: 'expanded-clauses',
    mode: 'multiple-choice',
    prompt: 'Identify the DETERMINER in this sentence: "Every player cheered loudly."',
    options: ['Every', 'player', 'cheered', 'loudly'],
    correctIndex: 0,
    coachTip:
      'A determiner introduces a noun ("every", "the", "this", "some", "two"). Here "Every" determines "player".',
  },
];

const BASE_SPELLING_WORDS: SpellingWordItem[] = [
  {
    id: 'sp-1',
    word: 'accidentally',
    clue: 'By mistake; not on purpose (contains double c and double l)',
    sentence: 'The defender accidentally kicked the ball out for a corner.',
    tip: 'Break it down: ac-ci-dent + al + ly!',
  },
  {
    id: 'sp-2',
    word: 'believe',
    clue: 'To feel sure that something is true (i before e!)',
    sentence: 'We believe our squad can win the cup.',
    tip: 'Remember: never beLIEve a LIE — "lie" hides inside be-lie-ve.',
  },
  {
    id: 'sp-3',
    word: 'calendar',
    clue: 'A chart showing days, weeks, and months (ends in -ar)',
    sentence: 'Cup final day is circled on the dressing-room calendar.',
    tip: 'Watch the ending: cal-en-dAR (not -er).',
  },
  {
    id: 'sp-4',
    word: 'caught',
    clue: 'Past tense of catch',
    sentence: 'The goalkeeper caught the spinning shot cleanly.',
    tip: 'c-a-u-g-h-t (same -aught pattern as taught).',
  },
  {
    id: 'sp-5',
    word: 'centre',
    clue: 'The exact middle spot of the pitch (UK spelling!)',
    sentence: 'Kick-off takes place from the centre circle.',
    tip: 'British English uses -re at the end: cen-tre.',
  },
  {
    id: 'sp-6',
    word: 'different',
    clue: 'Not the same as another',
    sentence: 'Each team wears a different coloured kit.',
    tip: 'Don\'t forget the double f and the "e" in dif-fer-ent.',
  },
  {
    id: 'sp-7',
    word: 'disappear',
    clue: 'To vanish from sight (dis + appear)',
    sentence: 'Watch the mud stains disappear after a wash.',
    tip: 'Prefix dis- (one s) + appear (two p\'s) = disappear.',
  },
  {
    id: 'sp-8',
    word: 'exercise',
    clue: 'Physical activity to stay fit and strong',
    sentence: 'Warm-up drills are great exercise before a match.',
    tip: 'ex-er-cise (uses c then s).',
  },
  {
    id: 'sp-9',
    word: 'experiment',
    clue: 'A scientific test to discover how something works',
    sentence: 'We ran a circuit experiment in the stadium lab.',
    tip: 'ex-per-i-ment — sound out all four syllables.',
  },
  {
    id: 'sp-10',
    word: 'favourite',
    clue: 'Liked more than all others (UK spelling)',
    sentence: 'Football is my favourite sport to play.',
    tip: 'British English keeps the "u": fav-our-ite.',
  },
  {
    id: 'sp-11',
    word: 'forward',
    clue: 'Towards the front; also an attacking player!',
    sentence: 'The centre forward sprinted into the penalty box.',
    tip: 'for + ward — don\'t drop the first r!',
  },
  {
    id: 'sp-12',
    word: 'guard',
    clue: 'To protect or defend carefully',
    sentence: 'Two defenders stayed back to guard the goal.',
    tip: 'Remember the silent u after g: g-u-ard.',
  },
  {
    id: 'sp-13',
    word: 'height',
    clue: 'How tall or high something is',
    sentence: 'The crossbar is at a height of just over two metres.',
    tip: 'Starts with h + eight (h-e-i-g-h-t)!',
  },
  {
    id: 'sp-14',
    word: 'imagine',
    clue: 'To picture something in your mind',
    sentence: 'Imagine lifting the trophy in front of forty thousand fans!',
    tip: 'im-ag-ine (ends with -ine).',
  },
  {
    id: 'sp-15',
    word: 'important',
    clue: 'Having great value or meaning',
    sentence: 'Teamwork is the most important skill on the pitch.',
    tip: 'im-por-tant (ends in -ant).',
  },
  {
    id: 'sp-16',
    word: 'library',
    clue: 'A place filled with books to borrow and read',
    sentence: 'He borrowed a football tactics book from the school library.',
    tip: 'Keep both r\'s: lib-ra-ry.',
  },
  {
    id: 'sp-17',
    word: 'opposite',
    clue: 'Completely across from or facing the other way',
    sentence: 'At half-time, Barcelona and Chelsea returned to the opposite ends of the pitch.',
    tip: 'Double p, then o-s-i-t-e.',
  },
  {
    id: 'sp-18',
    word: 'peculiar',
    clue: 'Strange, odd, or unusual',
    sentence: 'The ball took a peculiar bounce off the corner flag.',
    tip: 'pe-cu-li-ar (ends in -ar).',
  },
  {
    id: 'sp-19',
    word: 'position',
    clue: 'Where a player stands or plays on the field',
    sentence: 'Midfielder is a busy position on the pitch.',
    tip: 'pos-i-tion (-tion ending).',
  },
  {
    id: 'sp-20',
    word: 'possess',
    clue: 'To own or have control of something',
    sentence: 'Brazil and Germany possess proud World Cup histories.',
    tip: 'Four s\'s in total: pos-sess!',
  },
  {
    id: 'sp-21',
    word: 'pressure',
    clue: 'A strong push or tense match moment',
    sentence: 'She stayed calm under pressure at the penalty spot.',
    tip: 'Double s: pres-sure.',
  },
  {
    id: 'sp-22',
    word: 'remember',
    clue: 'To keep something in your memory',
    sentence: 'Remember to put a comma after a fronted adverbial.',
    tip: 're-mem-ber.',
  },
  {
    id: 'sp-23',
    word: 'separate',
    clue: 'Set apart; not joined together',
    sentence: 'Keep muddy boots in a separate bag.',
    tip: 'There is "a rat" in sep-a-rat-e!',
  },
  {
    id: 'sp-24',
    word: 'straight',
    clue: 'Without any curve or bend',
    sentence: 'David Beckham curled the free kick straight towards the top corner in our imagined match.',
    tip: 'st-r-aight (silent gh).',
  },
  {
    id: 'sp-25',
    word: 'strength',
    clue: 'Physical power or force',
    sentence: 'Running hills builds leg strength for the second half.',
    tip: 'Don\'t forget the g before th: stren-g-th.',
  },
  {
    id: 'sp-26',
    word: 'surprise',
    clue: 'An unexpected event',
    sentence: 'The underdog scored a surprise goal against Real Madrid in our story!',
    tip: 'Starts with sur- (has a silent first r): sur-prise.',
  },
];

export const HOMOPHONE_ITEMS: HomophoneItem[] = [
  {
    id: 'hm-1',
    sentenceBefore: 'Everyone cheered ',
    sentenceAfter: ' the away fans when the goal went in.',
    options: ['except', 'accept'],
    correct: 'except',
    tip: '"Except" means excluding/apart from. "Accept" means to agree or receive.',
  },
  {
    id: 'hm-2',
    sentenceBefore: 'Heavy rain can ',
    sentenceAfter: ' how fast the ball rolls on grass.',
    options: ['affect', 'effect'],
    correct: 'affect',
    tip: '"Affect" is usually the verb (an action that changes something). "Effect" is usually the noun (the result).',
  },
  {
    id: 'hm-3',
    sentenceBefore: 'Check ',
    sentenceAfter: ' the pitch is dry enough for training.',
    options: ['whether', 'weather'],
    correct: 'whether',
    tip: '"Whether" means "if". "Weather" is rain, sun, wind, or snow!',
  },
  {
    id: 'hm-4',
    sentenceBefore: 'He stamped on the ',
    sentenceAfter: ' so the equipment trolley wouldn\'t roll away.',
    options: ['brake', 'break'],
    correct: 'brake',
    tip: '"Brake" stops wheels. "Break" means snap or take a half-time rest.',
  },
  {
    id: 'hm-5',
    sentenceBefore: 'She gave the team a quick ',
    sentenceAfter: ' talk before extra time.',
    options: ['peace', 'piece'],
    correct: 'peace',
    tip: 'Wait—check the meaning: "piece" is a slice/bit (e.g., a piece of advice), while "peace" means calm/quiet. Here "a peace" isn\'t right—let\'s pick a better context!',
  },
  {
    id: 'hm-6',
    sentenceBefore: 'At half-time, the Barcelona captain ate a ',
    sentenceAfter: ' of orange.',
    options: ['piece', 'peace'],
    correct: 'piece',
    tip: '"Piece" has PIE inside it — a piece of pie or a piece of orange!',
  },
  {
    id: 'hm-7',
    sentenceBefore: 'After twisting his ankle, his ',
    sentenceAfter: ' took a week to heal.',
    options: ['heel', 'heal'],
    correct: 'heel',
    tip: '"Heel" is the back part of your foot or boot. "Heal" means to get better.',
  },
  {
    id: 'hm-8',
    sentenceBefore: 'Tie a tight ',
    sentenceAfter: ' in your boot laces before kick-off.',
    options: ['knot', 'not'],
    correct: 'knot',
    tip: '"Knot" (with a silent k) is what you tie in laces or rope.',
  },
  {
    id: 'hm-9',
    sentenceBefore: 'That was the most exciting match I have ever ',
    sentenceAfter: '!',
    options: ['seen', 'scene'],
    correct: 'seen',
    tip: '"Seen" is the verb (used with have/has). "Scene" is a view or part of a play.',
  },
  {
    id: 'hm-10',
    sentenceBefore: 'The England captain kicked the ',
    sentenceAfter: ' into the top-right net.',
    options: ['ball', 'bawl'],
    correct: 'ball',
    tip: '"Ball" is for sports; "bawl" means to cry loudly.',
  },
  {
    id: 'hm-11',
    sentenceBefore: 'The ',
    sentenceAfter: ' reason Brazil won the World Cup final was brilliant teamwork.',
    options: ['main', 'mane'],
    correct: 'main',
    tip: '"Main" means most important. "Mane" is the hair on a lion or horse.',
  },
  {
    id: 'hm-12',
    sentenceBefore: 'From the top stand at Wembley, the stadium turf looked completely flat and ',
    sentenceAfter: '.',
    options: ['plain', 'plane'],
    correct: 'plain',
    tip: '"Plain" means simple or flat ground. "Plane" is an aeroplane or flat geometry surface.',
  },
];

// Filter out hm-5 placeholder so every single homophone item is crystal clear!
export const CLEAN_HOMOPHONE_ITEMS: HomophoneItem[] = HOMOPHONE_ITEMS.filter((item) => item.id !== 'hm-5');

export const AFFIX_ITEMS: AffixItem[] = [
  {
    id: 'af-1',
    root: 'appear',
    affix: 'dis-',
    kind: 'prefix',
    result: 'disappear',
    meaningPrompt: 'Make the opposite of "appear" (vanish from sight):',
    distractors: ['unappear', 'misappear', 'inappear'],
    tip: 'Use "dis-" to mean the opposite of appear -> disappear.',
  },
  {
    id: 'af-2',
    root: 'legal',
    affix: 'il-',
    kind: 'prefix',
    result: 'illegal',
    meaningPrompt: 'Make the opposite of "legal" (against the rules, like a handball!):',
    distractors: ['inlegal', 'unlegal', 'irlegal'],
    tip: 'Before words starting with L, "in-" changes to "il-" -> illegal.',
  },
  {
    id: 'af-3',
    root: 'regular',
    affix: 'ir-',
    kind: 'prefix',
    result: 'irregular',
    meaningPrompt: 'Make the opposite of "regular" (e.g. an uneven plural noun):',
    distractors: ['inregular', 'unregular', 'ilregular'],
    tip: 'Before words starting with R, "in-" changes to "ir-" -> irregular.',
  },
  {
    id: 'af-4',
    root: 'possible',
    affix: 'im-',
    kind: 'prefix',
    result: 'impossible',
    meaningPrompt: 'Make the opposite of "possible" (cannot be done):',
    distractors: ['inpossible', 'unpossible', 'dispossible'],
    tip: 'Before words starting with M or P, "in-" changes to "im-" -> impossible.',
  },
  {
    id: 'af-5',
    root: 'national',
    affix: 'inter-',
    kind: 'prefix',
    result: 'international',
    meaningPrompt: 'Add a prefix meaning "between nations" (like a World Cup match!):',
    distractors: ['subnational', 'supernational', 'misnational'],
    tip: '"inter-" means between or among -> international.',
  },
  {
    id: 'af-6',
    root: 'marine',
    affix: 'sub-',
    kind: 'prefix',
    result: 'submarine',
    meaningPrompt: 'Add a prefix meaning "under" (under the sea):',
    distractors: ['supermarine', 'intermarine', 'remarine'],
    tip: '"sub-" means under or below -> submarine, substitute!',
  },
  {
    id: 'af-7',
    root: 'danger',
    affix: '-ous',
    kind: 'suffix',
    result: 'dangerous',
    meaningPrompt: 'Turn the noun "danger" into an adjective meaning "full of danger":',
    distractors: ['dangeration', 'dangerly', 'dangertion'],
    tip: 'The suffix "-ous" turns nouns into adjectives meaning "full of" -> dangerous.',
  },
  {
    id: 'af-8',
    root: 'inform',
    affix: '-ation',
    kind: 'suffix',
    result: 'information',
    meaningPrompt: 'Turn the verb "inform" into a noun:',
    distractors: ['informous', 'informly', 'informness'],
    tip: 'The suffix "-ation" turns verbs into nouns -> information.',
  },
  {
    id: 'af-9',
    root: 'behave',
    affix: 'mis-',
    kind: 'prefix',
    result: 'misbehave',
    meaningPrompt: 'Add a prefix meaning "wrongly" or "badly" to "behave":',
    distractors: ['disbehave', 'unbehave', 'rebehave'],
    tip: '"mis-" means wrongly or badly -> misbehave, misspell.',
  },
  {
    id: 'af-10',
    root: 'replay',
    affix: 're-',
    kind: 'prefix',
    result: 'replay',
    meaningPrompt: 'Add a prefix meaning "again" to "play" (like a VAR video check!):',
    distractors: ['unplay', 'subplay', 'misplay'],
    tip: '"re-" means again or back -> replay.',
  },
];

export const READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'rp-1',
    title: 'The Mystery of the Flat Match Ball',
    category: 'Football + States of Matter',
    sentences: [
      'Ten minutes before kick-off, Coach Patel pumped up three brand-new match balls in the warm dressing room.',
      'Outside, frost sparkled across the grass because the winter air had plunged to minus two degrees Celsius.',
      'By half-time, Leo picked up the ball for a corner kick and frowned: it felt noticeably softer and squishier than before.',
      '"We haven\'t got a puncture," explained Coach Patel, holding up a spare ball that had stayed indoors. "Look how firm this one still is!"',
      'Inside the cold ball, the gas particles had cooled down, slowed down, and packed closer together, taking up less space.',
      'Once the match ball sat beside the warm radiator after full-time, it bounced back as round and firm as ever.',
    ],
    questions: [
      {
        id: 'rp1-q1',
        type: 'inference',
        question: 'How do we know Leo was surprised or worried when he picked up the ball at half-time?',
        evidenceSentenceIndex: 2,
        options: [
          'He frowned when he noticed it felt softer and squishier.',
          'He kicked the ball into the stands.',
          'He asked the referee to stop the game.',
          'He left the stadium immediately.',
        ],
        correctIndex: 0,
        coachTip:
          'Inference uses clues in actions! Frowning when something feels wrong shows surprise or worry.',
      },
      {
        id: 'rp1-q2',
        type: 'vocabulary',
        question: 'In sentence 2, what does the word "plunged" tell us about the temperature?',
        evidenceSentenceIndex: 1,
        options: [
          'It dropped very suddenly and steeply.',
          'It stayed warm and sunny.',
          'It rose slowly all afternoon.',
          'It blew away in the wind.',
        ],
        correctIndex: 0,
        coachTip:
          '"Plunged" means dropped sharply downwards — much stronger than just "went down".',
      },
      {
        id: 'rp1-q3',
        type: 'retrieval',
        question: 'Why did the ball feel soft on the freezing pitch?',
        evidenceSentenceIndex: 4,
        options: [
          'The gas particles inside cooled down and packed closer together.',
          'Someone let air out through the valve.',
          'A dog bit a hole in the leather.',
          'The grass absorbed all the air.',
        ],
        correctIndex: 0,
        coachTip:
          'Check sentence 5: cooling gases contract because their particles slow down and move closer together.',
      },
    ],
  },
  {
    id: 'rp-2',
    title: 'Floodlight Failure at Striker Park',
    category: 'Football + Electricity',
    sentences: [
      'Dusk settled over Striker Park just as the cup semi-final reached the final five minutes.',
      'Suddenly, the towering north floodlight flickered twice and plunged the penalty area into shadow.',
      'The stadium electrician, Priya, dashed to the control box and peered at the series circuit diagram.',
      'A heavy hailstone had cracked one metal switch, leaving a tiny air gap so the circuit was no longer complete.',
      'Priya quickly wrapped a strip of copper tape around a spare steel lever to bridge the break in the wire.',
      'Instantly, the floodlights blazed back into life, and Striker United scored the winning goal!',
    ],
    questions: [
      {
        id: 'rp2-q1',
        type: 'retrieval',
        question: 'What stopped the north floodlight from working?',
        evidenceSentenceIndex: 3,
        options: [
          'A cracked switch left an air gap, breaking the complete circuit.',
          'The referee turned off the stadium power.',
          'A bird sat on the light bulb.',
          'The battery ran out of water.',
        ],
        correctIndex: 0,
        coachTip:
          'Sentence 4 explains that an air gap meant the circuit was no longer complete.',
      },
      {
        id: 'rp2-q2',
        type: 'inference',
        question: 'Why did Priya choose copper tape and a steel lever to fix the gap?',
        evidenceSentenceIndex: 4,
        options: [
          'Metals like copper and steel are good electrical conductors.',
          'They looked shiny under the moon.',
          'She ran out of plastic cones.',
          'Wood and rubber conduct electricity faster.',
        ],
        correctIndex: 0,
        coachTip:
          'In Year 4 Science, metals such as copper and steel are great conductors that let electricity flow!',
      },
      {
        id: 'rp2-q3',
        type: 'vocabulary',
        question: 'What does "blazed" suggest about the floodlights in the final sentence?',
        evidenceSentenceIndex: 5,
        options: [
          'They shone fiercely and brightly.',
          'They stayed dim and flickering.',
          'They caught fire and melted.',
          'They buzzed very quietly.',
        ],
        correctIndex: 0,
        coachTip:
          '"Blazed" creates a powerful picture of bright, intense light filling the pitch.',
      },
    ],
  },
  {
    id: 'rp-3',
    title: 'The Muddy Boot Clue',
    category: 'Matchday Detective',
    sentences: [
      'Someone had tracked thick red clay all across the clean dressing-room carpet before the team talk.',
      'Coach Reed scanned the row of benches, where four players were lacing up their boots.',
      'Tariq\'s boots gleamed like new mirrors, while Chloe was still pulling dry, crumbly sand out of her socks.',
      'In the corner, Ben nervously tucked a towel over his bright orange trainers, though tiny clumps of crimson mud clung to his heels.',
      '"Ben," said Coach Reed gently, "before we start tactics, grab a brush for the carpet—and next time, use the boot scraper outside!"',
    ],
    questions: [
      {
        id: 'rp3-q1',
        type: 'inference',
        question: 'Which clue best reveals that Ben felt guilty?',
        evidenceSentenceIndex: 3,
        options: [
          'He nervously tucked a towel over his muddy trainers.',
          'He was wearing bright orange trainers.',
          'He was sitting in the corner.',
          'He listened to Coach Reed.',
        ],
        correctIndex: 0,
        coachTip:
          'Hiding the trainers nervously under a towel shows he knew he had made the mess!',
      },
      {
        id: 'rp3-q2',
        type: 'vocabulary',
        question: 'What colour is "crimson" in sentence 4?',
        evidenceSentenceIndex: 3,
        options: [
          'Deep red',
          'Bright blue',
          'Pale yellow',
          'Dark green',
        ],
        correctIndex: 0,
        coachTip:
          'Compare sentence 1 ("thick red clay") with sentence 4 ("crimson mud") — context tells us crimson means deep red!',
      },
      {
        id: 'rp3-q3',
        type: 'prediction',
        question: 'What is Ben most likely to do straight after this scene?',
        evidenceSentenceIndex: 4,
        options: [
          'Fetch a brush and sweep the red clay off the carpet.',
          'Run onto the pitch without his boots.',
          'Throw away his orange trainers.',
          'Blame Tariq for the mud.',
        ],
        correctIndex: 0,
        coachTip:
          'Coach Reed asked him to grab a brush before tactics, and Ben knows he was caught fairly.',
      },
    ],
  },
  {
    id: 'rp-4',
    title: 'The Roar Across the Valley',
    category: 'Football + Sound',
    sentences: [
      'Every home match, the Striker United drummers bang a giant bass drum whenever the team wins a corner.',
      'Up in the front row, Maya can actually feel her chest tingle from the strong vibrations travelling through the air.',
      'Half a mile away across the park, her grandad listens from his garden bench, where the drumbeat sounds much fainter.',
      'When the drummers hit the stretched drum skin harder, the sound wave carries more energy and grows louder.',
      'Tightening the drum skin makes the vibrations wobble faster, raising the pitch from a deep boom to a sharp snap.',
    ],
    questions: [
      {
        id: 'rp4-q1',
        type: 'retrieval',
        question: 'Why does the drumbeat sound fainter to Maya’s grandad half a mile away?',
        evidenceSentenceIndex: 2,
        options: [
          'Sounds get fainter as the distance from the sound source increases.',
          'The drum skin snapped.',
          'Sound cannot travel through air.',
          'He turned the pitch down.',
        ],
        correctIndex: 0,
        coachTip:
          'Distance weakens sound vibrations as they spread out through the air.',
      },
      {
        id: 'rp4-q2',
        type: 'summary',
        question: 'What is the main idea of the final two sentences?',
        evidenceSentenceIndex: 4,
        options: [
          'Hitting harder changes volume, while tightening the skin changes pitch.',
          'Grandad prefers quiet gardens to noisy stadiums.',
          'Only Maya can hear drums in the front row.',
          'Drums are only played during corners.',
        ],
        correctIndex: 0,
        coachTip:
          'Sentence 4 covers volume (hitting harder) and sentence 5 covers pitch (tightening the skin).',
      },
    ],
  },
  {
    id: 'rp-5',
    title: 'A World of Football Cards',
    category: 'Football + Reading Detective',
    sentences: [
      'For a class project, Amina spread football cards across a table and made three headings: Players, Clubs and Nations.',
      'She placed Pelé, David Beckham, Cristiano Ronaldo and Lionel Messi under Players, then added Kylian Mbappé, Jude Bellingham, Erling Haaland, Vinícius Júnior and Lamine Yamal.',
      'Her Clubs page included Manchester United, Manchester City, Chelsea, Barcelona, Real Madrid, Bayern Munich, Boca Juniors and Al Hilal.',
      'On the Nations page, Amina wrote Brazil, Germany, Italy, Argentina, France, Spain, Uruguay and England, countries that have won the men’s FIFA World Cup.',
      'She checked each card carefully and noticed that some players had represented more than one club during their careers.',
      'At the end, Amina invited her classmates to choose a favourite card and explain what clues helped them sort it.',
    ],
    questions: [
      {
        id: 'rp5-q1',
        type: 'retrieval',
        question: 'Which heading did Amina use for Barcelona and Bayern Munich?',
        evidenceSentenceIndex: 2,
        options: ['Clubs', 'Players', 'Nations', 'Stadiums'],
        correctIndex: 0,
        coachTip: 'Sentence 3 lists the football clubs on Amina’s Clubs page.',
      },
      {
        id: 'rp5-q2',
        type: 'retrieval',
        question: 'Name one country from Amina’s list that has won the men’s FIFA World Cup.',
        evidenceSentenceIndex: 3,
        options: ['Brazil', 'Canada', 'Japan', 'India'],
        correctIndex: 0,
        coachTip: 'Sentence 4 names Brazil, Germany, Italy, Argentina, France, Spain, Uruguay and England.',
      },
      {
        id: 'rp5-q3',
        type: 'inference',
        question: 'Why did Amina check each card carefully?',
        evidenceSentenceIndex: 4,
        options: [
          'Some players had represented more than one club, so sorting needed care.',
          'The cards were too heavy to lift.',
          'She wanted to remove all the player names.',
          'The table had no room for headings.',
        ],
        correctIndex: 0,
        coachTip: 'The clue says a player may have represented more than one club, so Amina needed to check the information.',
      },
      {
        id: 'rp5-q4',
        type: 'vocabulary',
        question: 'In this passage, what does “represented” mean?',
        evidenceSentenceIndex: 4,
        options: [
          'Played for or belonged to a team',
          'Drew a picture of a team',
          'Watched a team on television',
          'Built a new stadium',
        ],
        correctIndex: 0,
        coachTip: 'Here “represented a club” means the player played for that club.',
      },
    ],
  },
];

export const WRITING_PROMPTS = {
  adverbials: [
    'As quick as a flash,',
    'Under the dazzling floodlights,',
    'Just before the final whistle,',
    'Without a moment of hesitation,',
    'In the final minute of extra time,',
  ],
  nounPhrases: [
    'Cristiano Ronaldo, the fearless forward in our imagined match',
    'the determined Brazil captain in the emerald-green jersey',
    'a soaring, unstoppable shot from a Barcelona player',
    'the agile goalkeeper guarding Manchester City’s goal',
    'the quick-footed England striker beside Jude Bellingham',
    'a powerful header from a Chelsea forward',
  ],
  conjunctions: [
    { word: 'because', clause: 'he spotted a tiny gap behind the defenders' },
    { word: 'although', clause: 'the rain was pouring down across the pitch' },
    { word: 'while', clause: 'supporters of Real Madrid and Manchester United held their breath' },
    { word: 'before', clause: 'the referee could blow for full-time' },
    { word: 'as', clause: 'fans from Brazil, Spain and England cheered together' },
  ],
  quotes: [
    '"What an unbelievable strike!" roared the manager in our made-up match story.',
    '"Never give up until the whistle blows!" shouted the captain in our practice report.',
    '"Did you see that top-corner finish?" gasped the commentator.',
    '"Our team worked together!" cheered an imaginary player after the final whistle.',
  ],
};

export interface ProofReadChallenge {
  id: string;
  title: string;
  flawedText: string;
  bugPrompt: string;
  options: string[];
  correctIndex: number;
  correctedText: string;
  coachTip: string;
}

export const PROOFREAD_CHALLENGES: ProofReadChallenge[] = [
  {
    id: 'pr-1',
    title: 'Fronted Adverbial & Verb Fix',
    flawedText: 'After the match we was cheering because our striker scored.',
    bugPrompt: 'Spot TWO Year 4 errors in this match report sentence and pick the polished fix:',
    options: [
      'After the match, we were cheering because our striker scored.',
      'After, the match we was cheering because our striker scored.',
      'After the match, we was cheering, because our striker scored.',
      'After the match we were cheering because, our striker scored.',
    ],
    correctIndex: 0,
    correctedText: 'After the match, we were cheering because our striker scored.',
    coachTip:
      'Add a comma after the fronted adverbial "After the match," and use Standard English "we were" instead of "we was"!',
  },
  {
    id: 'pr-2',
    title: 'Direct Speech & Apostrophe Polish',
    flawedText: '"Where are the players boots"? asked Coach Patel.',
    bugPrompt: 'Multiple players lost their boots! Pick the perfectly proof-read version:',
    options: [
      '"Where are the players\' boots?" asked Coach Patel.',
      '"Where are the player\'s boots"? asked Coach Patel.',
      '"Where are the players boots?" asked, Coach Patel.',
      '"where are the players\' boots?" asked Coach Patel.',
    ],
    correctIndex: 0,
    correctedText: '"Where are the players\' boots?" asked Coach Patel.',
    coachTip:
      'Put the question mark INSIDE the inverted commas, and place the plural possessive apostrophe AFTER the s in "players\'".',
  },
];

export const GRAMMAR_QUESTIONS: GrammarQuestion[] = [...BASE_GRAMMAR_QUESTIONS, ...EXTRA_GRAMMAR_QUESTIONS].map(shuffleChoices);
export const SPELLING_WORDS: SpellingWordItem[] = [...BASE_SPELLING_WORDS, ...EXTRA_SPELLING_WORDS];
