import type { ScienceQuizItem } from '../types';
import { shuffleChoices } from '../utils/shuffle';
import {
  EXTRA_ANIMALS_QUIZ,
  EXTRA_ELECTRICITY_QUIZ,
  EXTRA_HABITATS_QUIZ,
  EXTRA_MATTER_QUIZ,
  EXTRA_SOUND_QUIZ,
} from './extraScience';

export interface ConductorMaterial {
  id: string;
  name: string;
  emoji: string;
  isConductor: boolean;
  note: string;
}

export const CONDUCTOR_MATERIALS: ConductorMaterial[] = [
  {
    id: 'copper-coin',
    name: 'Copper Coin',
    emoji: '🪙',
    isConductor: true,
    note: 'Copper is a metal — a brilliant electrical conductor!',
  },
  {
    id: 'steel-key',
    name: 'Steel Key',
    emoji: '🔑',
    isConductor: true,
    note: 'Steel is a metal alloy, so electric current flows right through it.',
  },
  {
    id: 'aluminium-foil',
    name: 'Foil Strip',
    emoji: '🥈',
    isConductor: true,
    note: 'Aluminium foil is a thin metal sheet that completes the circuit.',
  },
  {
    id: 'plastic-cone',
    name: 'Plastic Cone',
    emoji: '🚧',
    isConductor: false,
    note: 'Plastic is an electrical insulator — it blocks electric current.',
  },
  {
    id: 'wooden-peg',
    name: 'Wooden Peg',
    emoji: '🪵',
    isConductor: false,
    note: 'Dry wood is an insulator, so the floodlight bulb stays dark.',
  },
  {
    id: 'rubber-stud',
    name: 'Rubber Sole',
    emoji: '👟',
    isConductor: false,
    note: 'Rubber is a strong insulator, often used to coat wires safely!',
  },
];

const BASE_ELECTRICITY_QUIZ: ScienceQuizItem[] = [
  {
    id: 'el-1',
    skill: 'electricity',
    question: 'What happens in a simple series circuit if the switch is OPEN?',
    options: [
      'There is a break in the loop, so the bulb will NOT light.',
      'The bulb shines twice as brightly.',
      'Electricity jumps across the air without wires.',
      'Only half of the bulb lights up.',
    ],
    correctIndex: 0,
    coachTip: 'A circuit needs a complete, unbroken loop. An open switch breaks the loop!',
  },
  {
    id: 'el-2',
    skill: 'electricity',
    question: 'Why are copper wires inside a stadium coated in plastic?',
    options: [
      'Copper conducts electricity inside, while plastic insulates us safely outside.',
      'Plastic conducts electricity faster than copper.',
      'Copper keeps the plastic warm.',
      'Plastic makes the floodlights turn green.',
    ],
    correctIndex: 0,
    coachTip: 'Metals conduct electricity; plastics insulate to prevent electric shocks.',
  },
  {
    id: 'el-3',
    skill: 'electricity',
    question: 'Which group contains ONLY good electrical conductors?',
    options: [
      'Copper, iron, aluminium',
      'Wood, rubber, copper',
      'Plastic, glass, fabric',
      'Paper, iron, rubber',
    ],
    correctIndex: 0,
    coachTip: 'Metals (like copper, iron, aluminium, silver, gold) are good electrical conductors.',
  },
  {
    id: 'el-4',
    skill: 'electricity',
    question: 'Which part of a simple circuit provides the electrical push (energy)?',
    options: ['Cell / Battery', 'Switch', 'Buzzer', 'Plastic clip'],
    correctIndex: 0,
    coachTip: 'The cell (or battery) pushes electric current around the complete circuit.',
  },
];

export interface WaterCycleStage {
  id: string;
  term: string;
  clue: string;
}

export const WATER_CYCLE_STAGES: WaterCycleStage[] = [
  {
    id: 'evaporation',
    term: 'Evaporation',
    clue: 'Warmth turns liquid puddles on the pitch into invisible water vapour gas rising into the air.',
  },
  {
    id: 'condensation',
    term: 'Condensation',
    clue: 'Rising water vapour cools high in the sky and turns back into tiny liquid droplets forming clouds.',
  },
  {
    id: 'precipitation',
    term: 'Precipitation',
    clue: 'Heavy water droplets in clouds fall back down onto the stadium as rain, sleet, hail, or snow.',
  },
];

const BASE_MATTER_QUIZ: ScienceQuizItem[] = [
  {
    id: 'mt-1',
    skill: 'states-of-matter',
    question: 'At what temperature does pure liquid water freeze into solid ice?',
    options: ['0°C', '100°C', '37°C', '50°C'],
    correctIndex: 0,
    coachTip: 'Water freezes/melts at 0°C and boils at 100°C!',
  },
  {
    id: 'mt-2',
    skill: 'states-of-matter',
    question: 'Why do puddles on the training pitch dry up faster on a hot, windy afternoon?',
    options: [
      'Higher temperature increases the rate of evaporation into gas.',
      'The grass freezes the water.',
      'Water turns into solid rock.',
      'Condensation pulls the water underground.',
    ],
    correctIndex: 0,
    coachTip: 'Higher temperature gives liquid particles more energy to evaporate faster!',
  },
  {
    id: 'mt-3',
    skill: 'states-of-matter',
    question: 'When water droplets appear on the OUTSIDE of a cold water bottle at half-time, what is happening?',
    options: [
      'Condensation — water vapour in warm air cools and turns into liquid.',
      'Evaporation — the bottle is melting.',
      'Freezing — the air inside turned to ice.',
      'Filtering — water leaked through the solid plastic.',
    ],
    correctIndex: 0,
    coachTip: 'Warm water vapour in the air touches the cold bottle, cools down, and condenses into liquid drops.',
  },
  {
    id: 'mt-4',
    skill: 'states-of-matter',
    question: 'Which state of matter keeps a fixed shape and volume unless squashed or broken?',
    options: ['Solid', 'Liquid', 'Gas', 'Vapour'],
    correctIndex: 0,
    coachTip: 'Solids have tightly packed particles so they hold their own shape!',
  },
];

const BASE_SOUND_QUIZ: ScienceQuizItem[] = [
  {
    id: 'sd-1',
    skill: 'sound',
    question: 'How is every sound — from a referee whistle to a stadium drum — created?',
    options: [
      'Something vibrating rapidly.',
      'Light bouncing off grass.',
      'Electricity heating the air.',
      'Cold air freezing water.',
    ],
    correctIndex: 0,
    coachTip: 'All sounds are made by vibrations travelling through a medium (solid, liquid, or gas) to our ears.',
  },
  {
    id: 'sd-2',
    skill: 'sound',
    question: 'If a drummer hits the stadium drum MUCH HARDER, what changes?',
    options: [
      'The vibrations are stronger, so the volume is louder.',
      'The pitch becomes twice as high.',
      'The sound stops travelling.',
      'The vibrations disappear.',
    ],
    correctIndex: 0,
    coachTip: 'Stronger vibrations = bigger amplitude = LOUDER volume!',
  },
  {
    id: 'sd-3',
    skill: 'sound',
    question: 'How does tightening a guitar string or drum skin change the sound?',
    options: [
      'It vibrates faster, producing a higher pitch.',
      'It vibrates slower, producing a lower pitch.',
      'It turns the sound into a liquid.',
      'It makes the sound travel slower.',
    ],
    correctIndex: 0,
    coachTip: 'Faster vibrations (or shorter/tighter strings) create a HIGHER pitch!',
  },
  {
    id: 'sd-4',
    skill: 'sound',
    question: 'As you walk further away from the stadium speakers, the cheering sounds fainter. Why?',
    options: [
      'Sound spreads out and weakens as distance increases.',
      'Your ears switch off automatically.',
      'The speakers stop vibrating.',
      'Grass absorbs every pitch completely.',
    ],
    correctIndex: 0,
    coachTip: 'Sounds get fainter as the distance from the sound source increases.',
  },
];

export interface DigestiveOrgan {
  id: string;
  name: string;
  order: number;
  emoji: string;
  role: string;
}

export const DIGESTIVE_ORGANS: DigestiveOrgan[] = [
  {
    id: 'mouth',
    name: 'Mouth & Teeth',
    order: 1,
    emoji: '👄',
    role: 'Teeth chew food into small pieces while saliva starts breaking down starch.',
  },
  {
    id: 'oesophagus',
    name: 'Oesophagus',
    order: 2,
    emoji: '🥤',
    role: 'A muscular tube that squeezes chewed food down into the stomach.',
  },
  {
    id: 'stomach',
    name: 'Stomach',
    order: 3,
    emoji: '🫙',
    role: 'Churns food with acid and enzymes to break it into a smooth liquid mix.',
  },
  {
    id: 'small-intestine',
    name: 'Small Intestine',
    order: 4,
    emoji: '🌀',
    role: 'Absorbs vital nutrients and energy from digested food into the blood!',
  },
  {
    id: 'large-intestine',
    name: 'Large Intestine',
    order: 5,
    emoji: '💧',
    role: 'Absorbs remaining water back into the body and compacts waste.',
  },
];

const BASE_ANIMALS_QUIZ: ScienceQuizItem[] = [
  {
    id: 'an-1',
    skill: 'animals-humans',
    question: 'Which type of human teeth are flat at the front for BITING and slicing an apple at half-time?',
    options: ['Incisors', 'Molars', 'Canines', 'Wispers'],
    correctIndex: 0,
    coachTip: 'Incisors (front) bite/cut, canines tear, and premolars/molars at the back grind and chew!',
  },
  {
    id: 'an-2',
    skill: 'animals-humans',
    question: 'Where are most nutrients absorbed into the bloodstream to fuel a footballer\'s muscles?',
    options: ['Small intestine', 'Oesophagus', 'Incisor teeth', 'Ear drum'],
    correctIndex: 0,
    coachTip: 'The small intestine absorbs broken-down nutrients into the bloodstream.',
  },
  {
    id: 'an-3',
    skill: 'animals-humans',
    question: 'In the food chain: Pitch Grass → Worm → Robin → Fox, which organism is the PRODUCER?',
    options: ['Pitch Grass', 'Worm', 'Robin', 'Fox'],
    correctIndex: 0,
    coachTip: 'Plants are producers because they make their own food using sunlight!',
  },
  {
    id: 'an-4',
    skill: 'animals-humans',
    question: 'In Grass → Rabbit → Fox, the Fox hunts the Rabbit. What is the Fox in this chain?',
    options: ['Predator (and consumer)', 'Producer', 'Herbivore', 'Plant'],
    correctIndex: 0,
    coachTip: 'A predator hunts and eats other animals (prey). Rabbits are prey to foxes.',
  },
];

export interface CreatureNode {
  id: string;
  name: string;
  emoji: string;
  group: string;
  backbone: boolean;
  warmBlooded: boolean;
  feathers: boolean;
  gills: boolean;
  legs: number;
  fact: string;
}

export const PARK_CREATURES: CreatureNode[] = [
  {
    id: 'robin',
    name: 'Garden Robin',
    emoji: '🐦',
    group: 'Bird (Vertebrate)',
    backbone: true,
    warmBlooded: true,
    feathers: true,
    gills: false,
    legs: 2,
    fact: 'Vertebrate with feathers, wings, and lays hard-shelled eggs.',
  },
  {
    id: 'frog',
    name: 'Common Frog',
    emoji: '🐸',
    group: 'Amphibian (Vertebrate)',
    backbone: true,
    warmBlooded: false,
    feathers: false,
    gills: false,
    legs: 4,
    fact: 'Moist-skinned amphibian that lives in ponds near the sports field and on land.',
  },
  {
    id: 'pike',
    name: 'River Pike',
    emoji: '🐟',
    group: 'Fish (Vertebrate)',
    backbone: true,
    warmBlooded: false,
    feathers: false,
    gills: true,
    legs: 0,
    fact: 'Lives underwater, breathes with gills, and has fins and scales.',
  },
  {
    id: 'hedgehog',
    name: 'Hedgehog',
    emoji: '🦔',
    group: 'Mammal (Vertebrate)',
    backbone: true,
    warmBlooded: true,
    feathers: false,
    gills: false,
    legs: 4,
    fact: 'Warm-blooded mammal with hair/spines that feeds babies with milk.',
  },
  {
    id: 'beetle',
    name: 'Stag Beetle',
    emoji: '🪲',
    group: 'Insect (Invertebrate)',
    backbone: false,
    warmBlooded: false,
    feathers: false,
    gills: false,
    legs: 6,
    fact: 'Invertebrate (no backbone) with 6 legs and a hard outer exoskeleton.',
  },
  {
    id: 'worm',
    name: 'Earthworm',
    emoji: '🪱',
    group: 'Annelid (Invertebrate)',
    backbone: false,
    warmBlooded: false,
    feathers: false,
    gills: false,
    legs: 0,
    fact: 'Soft-bodied invertebrate with no backbone and 0 legs that aerates pitch soil!',
  },
];

const BASE_HABITATS_QUIZ: ScienceQuizItem[] = [
  {
    id: 'hb-1',
    skill: 'living-things',
    question: 'What is the difference between a vertebrate and an invertebrate?',
    options: [
      'Vertebrates have a backbone; invertebrates do NOT have a backbone.',
      'Vertebrates always live in water; invertebrates fly.',
      'Invertebrates have feathers; vertebrates have leaves.',
      'Vertebrates are plants; invertebrates are rocks.',
    ],
    correctIndex: 0,
    coachTip: 'Vertebrates (fish, amphibians, reptiles, birds, mammals) all have an internal backbone.',
  },
  {
    id: 'hb-2',
    skill: 'living-things',
    question: 'If a developer concretes over a wild meadow beside the pitch, what is the biggest risk to local hedgehogs and insects?',
    options: [
      'Environmental change removes their food sources and shelter, putting them in danger.',
      'They instantly turn into vertebrates.',
      'The concrete makes more flowers grow.',
      'Concrete creates new ponds for fish.',
    ],
    correctIndex: 0,
    coachTip: 'Environments can change due to humans or nature, threatening habitats, shelter, and food chains.',
  },
  {
    id: 'hb-3',
    skill: 'living-things',
    question: 'Why do scientists use a classification key?',
    options: [
      'To ask yes/no questions that identify and group living things accurately.',
      'To unlock the stadium locker room.',
      'To measure temperature in degrees Celsius.',
      'To test electrical conductors.',
    ],
    correctIndex: 0,
    coachTip: 'A classification key narrows down species step-by-step using observable features.',
  },
];

export const ELECTRICITY_QUIZ: ScienceQuizItem[] = [...BASE_ELECTRICITY_QUIZ, ...EXTRA_ELECTRICITY_QUIZ].map(shuffleChoices);
export const MATTER_QUIZ: ScienceQuizItem[] = [...BASE_MATTER_QUIZ, ...EXTRA_MATTER_QUIZ].map(shuffleChoices);
export const SOUND_QUIZ: ScienceQuizItem[] = [...BASE_SOUND_QUIZ, ...EXTRA_SOUND_QUIZ].map(shuffleChoices);
export const ANIMALS_QUIZ: ScienceQuizItem[] = [...BASE_ANIMALS_QUIZ, ...EXTRA_ANIMALS_QUIZ].map(shuffleChoices);
export const HABITATS_QUIZ: ScienceQuizItem[] = [...BASE_HABITATS_QUIZ, ...EXTRA_HABITATS_QUIZ].map(shuffleChoices);
