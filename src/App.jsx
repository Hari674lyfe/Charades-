import { useEffect, useRef, useState } from 'react';
import { pickWords } from './words';
import { clearScores, loadScores, saveScore } from './scores';
import ImposterGame from './ImposterGame';
import './App.css';

const GAME_SECONDS = 5 * 60;
const WORD_COUNT = 50;

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function NavBar({ active, onChange }) {
  return (
    <nav className="game-nav two" aria-label="Games">
      <button
        type="button"
        className={active === 'charades' ? 'active' : ''}
        onClick={() => onChange('charades')}
      >
        Charades
      </button>
      <button
        type="button"
        className={active === 'imposter' ? 'active' : ''}
        onClick={() => onChange('imposter')}
      >
        Imposter
      </button>
    </nav>
  );
}

function CharadesHome({ onPickMode, onOpenScores }) {
  return (
    <section className="screen home">
      <p className="eyebrow">Party game</p>
      <h1 className="brand">Charades</h1>
      <p className="tagline">Act it out. No talking. One-word clues.</p>

      <div className="difficulty-row">
        <button type="button" className="diff-btn easy" onClick={() => onPickMode('easy')}>
          Easy
          <span>Easy to act</span>
        </button>
        <button type="button" className="diff-btn medium" onClick={() => onPickMode('medium')}>
          Medium
          <span>Trickier to act</span>
        </button>
        <button type="button" className="diff-btn hard" onClick={() => onPickMode('hard')}>
          Hard
          <span>Objects · life · feelings</span>
        </button>
      </div>

      <button type="button" className="link-btn" onClick={onOpenScores}>
        View scores
      </button>
    </section>
  );
}

function Scores({ scores, onBack, onClear }) {
  return (
    <section className="screen scores">
      <h1>Scores</h1>
      <p className="tagline">Saved on this phone / computer only.</p>

      {scores.length === 0 ? (
        <p className="empty">No games yet. Play a round first!</p>
      ) : (
        <ul className="score-list">
          {scores.map((row) => (
            <li key={row.id}>
              <div className="score-main">
                <strong>
                  {row.score}/{row.total}
                </strong>
                <span className={`badge ${row.difficulty}`}>{row.difficulty}</span>
              </div>
              <time>{new Date(row.playedAt).toLocaleString()}</time>
            </li>
          ))}
        </ul>
      )}

      <div className="score-actions">
        <button type="button" className="link-btn" onClick={onBack}>
          Back home
        </button>
        {scores.length > 0 && (
          <button type="button" className="link-btn danger" onClick={onClear}>
            Clear scores
          </button>
        )}
      </div>
    </section>
  );
}

function CharadesRound({ difficulty, onFinish, onCancel }) {
  const [words] = useState(() => pickWords(difficulty, WORD_COUNT));
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [phase, setPhase] = useState('ready');
  const [secondsLeft, setSecondsLeft] = useState(GAME_SECONDS);
  const finishedRef = useRef(false);
  const scoreRef = useRef(0);
  scoreRef.current = score;

  const currentWord = words[index] ?? '';

  const finishGame = (reason) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish({
      difficulty,
      score: scoreRef.current,
      total: words.length,
      reason,
    });
  };

  useEffect(() => {
    if (phase !== 'playing') return undefined;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'playing' && secondsLeft === 0) {
      finishGame('timeup');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, phase]);

  const goNextWord = () => {
    setIndex((prev) => (prev + 1 >= words.length ? 0 : prev + 1));
  };

  const handleGotIt = () => {
    if (finishedRef.current || phase !== 'playing') return;
    setScore((n) => {
      const next = n + 1;
      scoreRef.current = next;
      return next;
    });
    goNextWord();
  };

  const handleSkip = () => {
    if (finishedRef.current || phase !== 'playing') return;
    goNextWord();
  };

  const urgent = phase === 'playing' && secondsLeft <= 30;

  if (phase === 'ready') {
    return (
      <section className="screen ready">
        <p className="eyebrow">{difficulty} mode</p>
        <h1 className="ready-title">Ready?</h1>
        <p className="tagline">
          You will see <strong>one word</strong> at a time.
          <br />
          Timer is <strong>5:00</strong>. It starts when you press Start.
        </p>
        <button type="button" className="start-btn" onClick={() => setPhase('playing')}>
          Start
        </button>
        <button type="button" className="link-btn center" onClick={onCancel}>
          Back
        </button>
      </section>
    );
  }

  return (
    <section className="screen game">
      <header className="game-bar">
        <div className="game-meta">
          <p className="eyebrow">{difficulty}</p>
          <p className="score-live">
            {score} got · word {Math.min(index + 1, words.length)}/{words.length}
          </p>
        </div>
        <div className={`timer ${urgent ? 'urgent' : ''}`}>{formatTime(secondsLeft)}</div>
        <button type="button" className="end-btn" onClick={() => finishGame('ended')}>
          End
        </button>
      </header>

      <div className="word-stage" aria-live="polite">
        <p className="word-label">Act this</p>
        <p className="word-one">{currentWord}</p>
      </div>

      <div className="play-actions">
        <button type="button" className="action-btn skip" onClick={handleSkip}>
          Skip
        </button>
        <button type="button" className="action-btn got" onClick={handleGotIt}>
          Got it!
        </button>
      </div>
    </section>
  );
}

export default function App() {
  const [activeGame, setActiveGame] = useState('charades');
  const [view, setView] = useState('home');
  const [difficulty, setDifficulty] = useState('easy');
  const [gameId, setGameId] = useState(0);
  const [scores, setScores] = useState(() => loadScores());
  const [toast, setToast] = useState('');

  const switchGame = (game) => {
    setActiveGame(game);
    setView('home');
    setToast('');
  };

  const pickMode = (level) => {
    setDifficulty(level);
    setGameId((id) => id + 1);
    setToast('');
    setView('game');
  };

  const finishGame = ({ difficulty: level, score, total, reason }) => {
    setView('home');
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      difficulty: level,
      score,
      total,
      playedAt: new Date().toISOString(),
    };
    setScores(saveScore(entry));
    setToast(
      reason === 'timeup'
        ? `Time's up! Score saved: ${score}/${total}`
        : `Round ended. Score saved: ${score}/${total}`,
    );
  };

  return (
    <div className="app-shell">
      <NavBar active={activeGame} onChange={switchGame} />

      {activeGame === 'charades' && (
        <>
          {toast && view === 'home' && (
            <div className="toast" role="status">
              <span>{toast}</span>
              <button type="button" onClick={() => setToast('')} aria-label="Dismiss">
                ×
              </button>
            </div>
          )}

          {view === 'home' && (
            <CharadesHome onPickMode={pickMode} onOpenScores={() => setView('scores')} />
          )}
          {view === 'scores' && (
            <Scores
              scores={scores}
              onBack={() => setView('home')}
              onClear={() => {
                clearScores();
                setScores([]);
              }}
            />
          )}
          {view === 'game' && (
            <CharadesRound
              key={gameId}
              difficulty={difficulty}
              onFinish={finishGame}
              onCancel={() => setView('home')}
            />
          )}
        </>
      )}

      {activeGame === 'imposter' && <ImposterGame key="imposter" />}
    </div>
  );
}
