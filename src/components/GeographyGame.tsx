import { useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Compass, Globe2, Lightbulb, MapPinned, RotateCcw } from 'lucide-react';
import { EXPLORER_COUNTRIES, GEOGRAPHY_QUESTIONS } from '../data/geographyData';
import type { GeographyQuestion } from '../data/geographyData';
import type { SkillId } from '../types';
import { playTone, speakText } from '../utils/audio';

interface GeographyGameProps {
  soundEnabled: boolean;
  speechEnabled: boolean;
  onRecordAnswer: (skill: SkillId, isCorrect: boolean, coins: number, xp: number) => void;
  onCompleteDrill: (badgeIds: string[]) => void;
  onBack: () => void;
}

type GeographyMode = 'explore' | 'quiz';

function pickQuestions(): GeographyQuestion[] {
  return [...GEOGRAPHY_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 5);
}

export function GeographyGame({
  soundEnabled,
  speechEnabled,
  onRecordAnswer,
  onCompleteDrill,
  onBack,
}: GeographyGameProps) {
  const [mode, setMode] = useState<GeographyMode>('explore');
  const [selectedCountryId, setSelectedCountryId] = useState('brazil');
  const [questions, setQuestions] = useState<GeographyQuestion[]>(() => pickQuestions());
  const [index, setIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [askedForHelp, setAskedForHelp] = useState(false);
  const [goals, setGoals] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = questions[index];
  const selectedCountry = EXPLORER_COUNTRIES.find((country) => country.id === selectedCountryId)!;

  const startQuiz = () => {
    setQuestions(pickQuestions());
    setIndex(0);
    setSelectedChoice(null);
    setAnswered(false);
    setIsCorrect(false);
    setAskedForHelp(false);
    setGoals(0);
    setFinished(false);
    setMode('quiz');
  };

  const handleAnswer = (choice: number) => {
    if (answered) return;
    const correct = choice === current.correctIndex;
    setSelectedChoice(choice);
    setAnswered(true);
    setIsCorrect(correct);
    if (correct) {
      setGoals((value) => value + 1);
      playTone('goal', soundEnabled);
    } else {
      playTone('save', soundEnabled);
    }
    onRecordAnswer('geography', correct, correct ? 12 : 2, correct ? 22 : 5);
  };

  const handleTeachMe = () => {
    if (answered) return;
    setAskedForHelp(true);
    setAnswered(true);
    setIsCorrect(false);
    playTone('save', soundEnabled);
    onRecordAnswer('geography', false, 2, 5);
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      onCompleteDrill(goals >= questions.length ? ['world-traveller', 'perfect-round'] : ['world-traveller']);
      playTone('whistle', soundEnabled);
      return;
    }
    setIndex((value) => value + 1);
    setSelectedChoice(null);
    setAnswered(false);
    setIsCorrect(false);
    setAskedForHelp(false);
  };

  return (
    <section className="game-panel geography-game" aria-label="World Cup geography explorers">
      <div className="drill-topbar">
        <button type="button" className="btn btn--ghost" onClick={mode === 'quiz' ? () => setMode('explore') : onBack}>
          <ArrowLeft size={18} />
          {mode === 'quiz' ? 'Back to World Map' : 'Back to Pitch'}
        </button>
        {mode === 'quiz' && !finished && (
          <span className="hud-pill hud-pill--gold">🗺️ Goals: {goals} / {questions.length}</span>
        )}
        <span className="hud-pill hud-pill--mint"><Globe2 size={17} /> Year 4 Geography</span>
      </div>

      <div className="geography-heading">
        <span className="hero-badge"><MapPinned size={15} /> World Cup explorers</span>
        <h2 className="section-title">{mode === 'quiz' ? 'Geography Match Quiz' : 'Scout the World Cup Map'}</h2>
        <p className="section-sub">
          {mode === 'quiz'
            ? 'Explore capitals, continents, map skills and physical features. Every answer comes with a mini-lesson.'
            : 'Choose a country pin to discover its capital, continent, landmark and football story.'}
        </p>
      </div>

      {mode === 'explore' ? (
        <>
          <div className="geography-map-layout">
            <div className="geo-map-card">
              <div className="geo-map-card__heading">
                <strong><Compass size={18} /> World Cup Explorer Map</strong>
                <span>Choose a pin to scout a country</span>
              </div>
              <div className="geo-map-stage" role="group" aria-label="Choose a country on the world map">
                <svg className="geo-map-art" viewBox="0 0 840 420" aria-hidden="true">
                  <path d="M66 98 101 68 157 73 185 96 226 91 252 119 232 143 205 151 198 178 169 188 158 218 125 207 105 178 80 162 69 132Z" />
                  <path d="m211 224 31 10 29 34-6 36-19 22-5 38-20 34-16-28 2-35-13-35 4-35-15-22Z" />
                  <path d="m376 104 24-20 41 4 21 17-8 20-25 4-18 20-29-3-17-18Z" />
                  <path d="m400 151 33-14 37 13 14 31-11 33-23 28-9 50-24 45-23-26 5-37-14-39 8-30-17-24Z" />
                  <path d="m463 97 42-23 66 10 38 25 58-4 57 36-18 30-41 1-32 28-43-10-36 22-31-18-47 7-23-24-44-1-21-30 18-29Z" />
                  <path d="m643 286 36-12 45 16 20 29-27 25-44-4-36-20Z" />
                  <path d="m731 235 14-4 9 12-11 15-13-7Z" />
                </svg>
                <div className="geo-map-label geo-map-label--north-america">NORTH AMERICA</div>
                <div className="geo-map-label geo-map-label--south-america">SOUTH AMERICA</div>
                <div className="geo-map-label geo-map-label--europe">EUROPE</div>
                <div className="geo-map-label geo-map-label--africa">AFRICA</div>
                <div className="geo-map-label geo-map-label--asia">ASIA</div>
                <div className="geo-map-label geo-map-label--oceania">OCEANIA</div>
                {EXPLORER_COUNTRIES.map((country) => (
                  <button
                    key={country.id}
                    type="button"
                    className={`geo-country-pin ${country.id === selectedCountryId ? 'geo-country-pin--selected' : ''}`}
                    style={{ left: `${country.mapPosition.x}%`, top: `${country.mapPosition.y}%` }}
                    aria-pressed={country.id === selectedCountryId}
                    onClick={() => setSelectedCountryId(country.id)}
                  >
                    <span aria-hidden="true">⚽</span>{country.name}
                  </button>
                ))}
              </div>
              <p className="geo-map-caption">A simple learning map: pin positions are approximate, and country borders are not shown.</p>
            </div>

            <aside className="geo-scout-report" aria-live="polite">
              <div className="geo-scout-report__eyebrow"><span>SCOUTING REPORT</span><span>{selectedCountry.continent}</span></div>
              <h3>{selectedCountry.name}</h3>
              <div className="geo-report-facts">
                <div><span>Capital city</span><strong>{selectedCountry.capital}</strong></div>
                <div><span>Famous landmark</span><strong>{selectedCountry.landmark}</strong></div>
              </div>
              <p className="geo-football-fact"><strong>Football fact</strong>{selectedCountry.footballFact}</p>
              <div className="geo-mini-definitions">
                <p><strong>Continent</strong> One of Earth’s seven very large land areas.</p>
                <p><strong>Capital</strong> A country’s main city for its national government.</p>
              </div>
            </aside>
          </div>

          <div className="geo-quiz-invite">
            <div><strong>Ready for a geography kick-off?</strong><span>Five questions, friendly explanations, and a “teach me” button whenever you need it.</span></div>
            <button type="button" className="btn btn--primary" onClick={startQuiz}>Start Geography Quiz <span aria-hidden="true">→</span></button>
          </div>
        </>
      ) : finished ? (
        <div className="question-box geo-finish goal-pop">
          <span className="hero-badge"><Globe2 size={15} /> Full-time report</span>
          <h3 className="hero-title">Great exploring! 🏆</h3>
          <p className="hero-desc">You scored <strong>{goals} out of {questions.length}</strong> goals in this geography match.</p>
          <p className="section-sub">Every question you explored included the answer, a definition and an example to help it stick.</p>
          <div className="geo-finish__actions">
            <button type="button" className="btn btn--primary" onClick={startQuiz}><RotateCcw size={17} /> Play another match</button>
            <button type="button" className="btn btn--ghost" onClick={() => setMode('explore')}><MapPinned size={17} /> Explore the map</button>
          </div>
        </div>
      ) : (
        <>
          <div className="drill-progress-dots" aria-label={`Question ${index + 1} of ${questions.length}`}>
            {questions.map((question, questionIndex) => (
              <span
                key={question.id}
                className={`drill-dot ${questionIndex < index ? 'drill-dot--done' : ''} ${questionIndex === index ? 'drill-dot--current' : ''}`}
              />
            ))}
            <span className="arena-tag">{current.topic}</span>
          </div>

          <div className="question-box geo-question-box">
            <div className="geo-question-head">
              <span className="geo-question-kicker"><Compass size={16} /> SCOUTING QUESTION {index + 1}</span>
              {speechEnabled && (
                <button type="button" className="icon-btn" onClick={() => speakText(current.question, speechEnabled)}>
                  Read question <span aria-hidden="true">🔊</span>
                </button>
              )}
            </div>
            <p className="question-prompt">{current.question}</p>
            <div className="options-grid" role="group" aria-label="Choose your answer">
              {current.options.map((option, optionIndex) => {
                const correctAnswer = optionIndex === current.correctIndex;
                const selectedAnswer = optionIndex === selectedChoice;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={answered}
                    className={`option-btn ${answered && correctAnswer ? 'option-btn--correct' : ''} ${answered && selectedAnswer && !isCorrect ? 'option-btn--wrong' : ''}`}
                    onClick={() => handleAnswer(optionIndex)}
                  >
                    <span className="option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
            {!answered && (
              <button type="button" className="geo-teach-button" onClick={handleTeachMe}>
                <Lightbulb size={18} /> I’m not sure — teach me
              </button>
            )}
          </div>

          {answered && (
            <div className={`geography-feedback ${isCorrect ? 'geography-feedback--correct' : 'geography-feedback--learn'}`} role="status" aria-live="polite">
              <div className="geography-feedback__icon" aria-hidden="true">{isCorrect ? <CheckCircle2 size={23} /> : <BookOpen size={23} />}</div>
              <div className="geography-feedback__copy">
                <span className="geography-feedback__eyebrow">{askedForHelp ? 'COACH EXPLAINER' : isCorrect ? 'GREAT SCOUTING!' : 'LET’S LEARN IT'}</span>
                <h3>{askedForHelp ? 'Here’s the answer and the idea behind it' : isCorrect ? 'That’s the right answer!' : 'Good try — here’s the answer'}</h3>
                <p className="geography-feedback__answer">Answer: <strong>{current.options[current.correctIndex]}</strong></p>
                <p><strong>{current.concept}</strong> {current.definition}</p>
                <p>{current.explanation}</p>
                <p className="geography-feedback__example"><strong>Example:</strong> {current.example}</p>
              </div>
              <button type="button" className="btn btn--gold" onClick={handleNext}>
                {index + 1 >= questions.length ? 'Finish match' : 'Next question →'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
