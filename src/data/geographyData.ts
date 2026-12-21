import { shuffleChoices } from '../utils/shuffle';
import { EXTRA_GEOGRAPHY_QUESTIONS } from './extraHumanities';
export interface ExplorerCountry {
  id: string;
  name: string;
  continent: string;
  capital: string;
  landmark: string;
  footballFact: string;
  mapPosition: { x: number; y: number };
}

export interface GeographyQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  concept: string;
  definition: string;
  explanation: string;
  example: string;
}

export const EXPLORER_COUNTRIES: ExplorerCountry[] = [
  {
    id: 'united-states',
    name: 'United States',
    continent: 'North America',
    capital: 'Washington, D.C.',
    landmark: 'Grand Canyon',
    footballFact: 'The United States co-hosted the 2026 FIFA World Cup with Canada and Mexico.',
    mapPosition: { x: 31, y: 37 },
  },
  {
    id: 'canada',
    name: 'Canada',
    continent: 'North America',
    capital: 'Ottawa',
    landmark: 'Rocky Mountains',
    footballFact: 'Canada co-hosted the 2026 FIFA World Cup with Mexico and the United States.',
    mapPosition: { x: 23, y: 27 },
  },
  {
    id: 'mexico',
    name: 'Mexico',
    continent: 'North America',
    capital: 'Mexico City',
    landmark: 'Chichén Itzá',
    footballFact: 'Mexico co-hosted the 2026 FIFA World Cup with Canada and the United States.',
    mapPosition: { x: 30, y: 48 },
  },
  {
    id: 'england',
    name: 'England',
    continent: 'Europe',
    capital: 'London',
    landmark: 'River Thames',
    footballFact: 'England won the men’s FIFA World Cup in 1966.',
    mapPosition: { x: 48, y: 36 },
  },
  {
    id: 'germany',
    name: 'Germany',
    continent: 'Europe',
    capital: 'Berlin',
    landmark: 'Brandenburg Gate',
    footballFact: 'Germany has won the men’s FIFA World Cup four times.',
    mapPosition: { x: 56, y: 34 },
  },
  {
    id: 'spain',
    name: 'Spain',
    continent: 'Europe',
    capital: 'Madrid',
    landmark: 'Sagrada Família',
    footballFact: 'Spain won the 2026 men’s FIFA World Cup, its second title.',
    mapPosition: { x: 46, y: 43 },
  },
  {
    id: 'morocco',
    name: 'Morocco',
    continent: 'Africa',
    capital: 'Rabat',
    landmark: 'Atlas Mountains',
    footballFact: 'Morocco’s national team is known as the Atlas Lions.',
    mapPosition: { x: 49, y: 52 },
  },
  {
    id: 'brazil',
    name: 'Brazil',
    continent: 'South America',
    capital: 'Brasília',
    landmark: 'Amazon River',
    footballFact: 'Brazil has won the men’s FIFA World Cup five times, the most of any nation.',
    mapPosition: { x: 40, y: 70 },
  },
  {
    id: 'japan',
    name: 'Japan',
    continent: 'Asia',
    capital: 'Tokyo',
    landmark: 'Mount Fuji',
    footballFact: 'Japan co-hosted the 2002 FIFA World Cup with South Korea.',
    mapPosition: { x: 79, y: 43 },
  },
  {
    id: 'australia',
    name: 'Australia',
    continent: 'Oceania',
    capital: 'Canberra',
    landmark: 'Great Barrier Reef',
    footballFact: 'Australia is part of the Asian Football Confederation.',
    mapPosition: { x: 80, y: 75 },
  },
];

const BASE_GEOGRAPHY_QUESTIONS: GeographyQuestion[] = [
  {
    id: 'geo-continent-brazil',
    topic: 'Continents',
    question: 'Which continent is Brazil in?',
    options: ['South America', 'Africa', 'Europe', 'Asia'],
    correctIndex: 0,
    concept: 'A continent is a very large area of connected land.',
    definition: 'Earth has seven continents: Africa, Antarctica, Asia, Europe, North America, South America and Oceania.',
    explanation: 'Brazil is the largest country in South America. The Andes Mountains run along part of the continent’s western edge.',
    example: 'Argentina and Brazil are both countries in South America.',
  },
  {
    id: 'geo-capital-spain',
    topic: 'Capital cities',
    question: 'What is the capital city of Spain?',
    options: ['Barcelona', 'Madrid', 'Seville', 'Valencia'],
    correctIndex: 1,
    concept: 'A capital city is where a country’s national government is based.',
    definition: 'The capital is the main city for a country’s government and national decisions.',
    explanation: 'Madrid is Spain’s capital. Barcelona is a famous city too, but it is not the capital.',
    example: 'Madrid is the capital of Spain; Brasília is the capital of Brazil.',
  },
  {
    id: 'geo-world-cup-spain',
    topic: 'Countries and sport',
    question: 'Which country won the 2026 men’s FIFA World Cup?',
    options: ['Argentina', 'Brazil', 'Spain', 'Germany'],
    correctIndex: 2,
    concept: 'A country is a place with its own land, people and government.',
    definition: 'A country is an area of land with its own government and borders.',
    explanation: 'Spain beat Argentina in the 2026 final. The tournament was hosted by Canada, Mexico and the United States.',
    example: 'Spain is a country in Europe; Brazil is a country in South America.',
  },
  {
    id: 'geo-equator',
    topic: 'Lines on maps',
    question: 'What does the Equator help us describe?',
    options: [
      'Whether a place is north or south of the middle of Earth',
      'How tall a mountain is',
      'The distance between two football teams',
      'Where a river ends',
    ],
    correctIndex: 0,
    concept: 'The Equator is an imaginary line around the middle of Earth.',
    definition: 'It is at 0° latitude and separates the Northern and Southern Hemispheres.',
    explanation: 'Places north of the Equator are in the Northern Hemisphere; places south are in the Southern Hemisphere.',
    example: 'The Equator passes through northern Brazil, so Brazil has land in both hemispheres.',
  },
  {
    id: 'geo-physical-feature',
    topic: 'Physical geography',
    question: 'Which is a physical feature?',
    options: ['A mountain', 'A road', 'A stadium', 'A bridge'],
    correctIndex: 0,
    concept: 'Physical features are natural parts of Earth’s surface.',
    definition: 'A physical feature is made by nature, not built by people.',
    explanation: 'Mountains, rivers, oceans and valleys are physical features. Roads and stadiums are human features.',
    example: 'Mount Fuji is a physical feature in Japan; Tokyo’s roads are human features.',
  },
  {
    id: 'geo-human-feature',
    topic: 'Human geography',
    question: 'Which is a human feature on a map?',
    options: ['A football stadium', 'A river', 'A rainforest', 'A mountain range'],
    correctIndex: 0,
    concept: 'Human features are places or structures made by people.',
    definition: 'A human feature is built or changed by people, such as a road, bridge, city or stadium.',
    explanation: 'A stadium is built by people. Rivers, rainforests and mountain ranges are natural physical features.',
    example: 'Wembley Stadium is a human feature in London, near the natural feature of the River Thames.',
  },
  {
    id: 'geo-map-key',
    topic: 'Map skills',
    question: 'What does a map key tell you?',
    options: [
      'What the map’s symbols and colours mean',
      'The name of every person in a place',
      'How old the map reader is',
      'Which football team will win',
    ],
    correctIndex: 0,
    concept: 'A map key is a guide to the symbols used on a map.',
    definition: 'A map key, sometimes called a legend, explains what symbols and colours represent.',
    explanation: 'A small blue line might mean a river, while a star could mark a capital city. The key explains those symbols.',
    example: 'On our explorer map, a football pin marks a country to scout.',
  },
  {
    id: 'geo-ocean-brazil',
    topic: 'Oceans and coasts',
    question: 'Which ocean lies along Brazil’s eastern coast?',
    options: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Southern Ocean'],
    correctIndex: 0,
    concept: 'An ocean is a huge body of salty water.',
    definition: 'The Atlantic Ocean lies between the Americas and Europe and Africa.',
    explanation: 'Brazil’s eastern coastline faces the Atlantic Ocean.',
    example: 'A map of Brazil shows the Atlantic Ocean to the east and several South American countries to the west.',
  },
  {
    id: 'geo-japan-landmark',
    topic: 'Landmarks',
    question: 'Which famous mountain is in Japan?',
    options: ['Mount Fuji', 'Mount Everest', 'Kilimanjaro', 'Ben Nevis'],
    correctIndex: 0,
    concept: 'A landmark is a well-known place or feature that helps people recognise an area.',
    definition: 'Landmarks can be natural, like a mountain, or built by people, like a tower.',
    explanation: 'Mount Fuji is a famous volcano and mountain in Japan. Mount Everest is in the Himalayas in Asia.',
    example: 'Mount Fuji is a natural landmark; the Eiffel Tower is a human-made landmark.',
  },
  {
    id: 'geo-capital-canada',
    topic: 'Capital cities',
    question: 'What is the capital city of Canada?',
    options: ['Toronto', 'Vancouver', 'Ottawa', 'Montreal'],
    correctIndex: 2,
    concept: 'A country’s largest city is not always its capital.',
    definition: 'The capital is where the national government is based; the biggest city is the one with the most people.',
    explanation: 'Ottawa is Canada’s capital. Toronto is Canada’s largest city, but it is not the capital.',
    example: 'Canberra is Australia’s capital, while Sydney is its largest city.',
  },
  {
    id: 'geo-2026-hosts',
    topic: 'World Cup host countries',
    question: 'Which three countries co-hosted the 2026 FIFA World Cup?',
    options: [
      'Canada, Mexico and the United States',
      'Brazil, Spain and Germany',
      'England, France and Italy',
      'Japan, Australia and Morocco',
    ],
    correctIndex: 0,
    concept: 'A host country is a country where a tournament takes place.',
    definition: 'A host can organise matches in one or more cities, and a tournament can have several host countries.',
    explanation: 'Canada, Mexico and the United States shared the 2026 tournament. They are all in North America.',
    example: 'The 2002 World Cup was co-hosted by Japan and South Korea.',
  },
];

export const GEOGRAPHY_QUESTIONS: GeographyQuestion[] = [...BASE_GEOGRAPHY_QUESTIONS, ...EXTRA_GEOGRAPHY_QUESTIONS].map(shuffleChoices);
