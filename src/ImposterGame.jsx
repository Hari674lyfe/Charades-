import { useEffect, useRef, useState } from 'react';
import { pickImposterRound } from './words';

const GAME_SECONDS = 5 * 60;
const MIN_PLAYERS = 3;
const MAX_PLAYERS = 12;
const DEFAULT_COUNT = 5;

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function makePlayers(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: `p-${i + 1}-${Date.now()}`,
    name: `Player ${i + 1}`,
  }));
}

export default function ImposterGame() {
  const [phase, setPhase] = useState('setup'); // setup | deal | playing | ended | reveal
  const [players, setPlayers] = useState(() => makePlayers(DEFAULT_COUNT));
  const [seen, setSeen] = useState(() => new Set());
  const [viewingId, setViewingId] = useState(null);
  const [secret, setSecret] = useState(null); // { word, hint, imposterId }
  const [secondsLeft, setSecondsLeft] = useState(GAME_SECONDS);
  const endedRef = useRef(false);

  const allSeen = secret && players.every((p) => seen.has(p.id));
  const imposter = secret ? players.find((p) => p.id === secret.imposterId) : null;

  const addPlayer = () => {
    if (players.length >= MAX_PLAYERS) return;
    const n = players.length + 1;
    setPlayers((prev) => [...prev, { id: `p-${n}-${Date.now()}`, name: `Player ${n}` }]);
  };

  const removePlayer = () => {
    if (players.length <= MIN_PLAYERS) return;
    setPlayers((prev) => prev.slice(0, -1));
  };

  const renamePlayer = (id, name) => {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));
  };

  const beginDeal = () => {
    const cleaned = players.map((p, i) => ({
      ...p,
      name: p.name.trim() || `Player ${i + 1}`,
    }));
    setPlayers(cleaned);
    const round = pickImposterRound();
    const imposterId = cleaned[Math.floor(Math.random() * cleaned.length)].id;
    setSecret({ ...round, imposterId });
    setSeen(new Set());
    setViewingId(null);
    setSecondsLeft(GAME_SECONDS);
    endedRef.current = false;
    setPhase('deal');
  };

  const openCard = (id) => {
    if (seen.has(id) || viewingId) return;
    setViewingId(id);
  };

  const hideCard = () => {
    if (!viewingId) return;
    setSeen((prev) => new Set(prev).add(viewingId));
    setViewingId(null);
  };

  const startRound = () => {
    setSecondsLeft(GAME_SECONDS);
    endedRef.current = false;
    setPhase('playing');
  };

  const stopRound = () => {
    if (endedRef.current) return;
    endedRef.current = true;
    setPhase('ended');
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
      stopRound();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, phase]);

  const viewingPlayer = players.find((p) => p.id === viewingId);
  const isViewingImposter = viewingId && secret && viewingId === secret.imposterId;
  const urgent = phase === 'playing' && secondsLeft <= 30;

  if (phase === 'setup') {
    return (
      <section className="screen imposter-setup">
        <p className="eyebrow">Pass the phone</p>
        <h1 className="brand small">Imposter</h1>
        <p className="tagline">
          Most players see the word. One imposter only gets a hint. Talk and find them!
        </p>

        <div className="player-count-row">
          <button type="button" className="count-btn" onClick={removePlayer} disabled={players.length <= MIN_PLAYERS}>
            −
          </button>
          <span>{players.length} players</span>
          <button type="button" className="count-btn" onClick={addPlayer} disabled={players.length >= MAX_PLAYERS}>
            +
          </button>
        </div>

        <ul className="player-edit-list">
          {players.map((p, i) => (
            <li key={p.id}>
              <label>
                <span>P{i + 1}</span>
                <input
                  value={p.name}
                  onChange={(e) => renamePlayer(p.id, e.target.value)}
                  maxLength={20}
                />
              </label>
            </li>
          ))}
        </ul>

        <button type="button" className="start-btn" onClick={beginDeal}>
          Continue
        </button>
      </section>
    );
  }

  if (phase === 'deal') {
    return (
      <section className="screen imposter-deal">
        <p className="eyebrow">Pass the phone</p>
        <h1 className="ready-title">Secret roles</h1>
        <p className="tagline">
          Each person taps their name, looks privately, then taps <strong>Hide &amp; pass</strong>.
        </p>

        <ul className="player-boxes">
          {players.map((p) => {
            const done = seen.has(p.id);
            return (
              <li key={p.id}>
                <button
                  type="button"
                  className={`player-box ${done ? 'seen' : ''}`}
                  disabled={done || Boolean(viewingId)}
                  onClick={() => openCard(p.id)}
                >
                  {p.name}
                  <span>{done ? 'Seen' : 'Tap to view'}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {allSeen && (
          <button type="button" className="start-btn" onClick={startRound}>
            Start game
          </button>
        )}

        {viewingPlayer && secret && (
          <div className="secret-overlay" role="dialog" aria-modal="true">
            <div className="secret-card">
              <p className="eyebrow">{viewingPlayer.name}</p>
              {isViewingImposter ? (
                <>
                  <h2>You are the Imposter</h2>
                  <p className="secret-label">Your hint</p>
                  <p className="secret-word hint">{secret.hint}</p>
                  <p className="secret-note">Do not say you are the imposter. Bluff!</p>
                </>
              ) : (
                <>
                  <h2>You are a Crew</h2>
                  <p className="secret-label">The word</p>
                  <p className="secret-word">{secret.word}</p>
                  <p className="secret-note">Find the imposter. Do not show this screen.</p>
                </>
              )}
              <button type="button" className="start-btn" onClick={hideCard}>
                Hide &amp; pass
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  if (phase === 'playing') {
    return (
      <section className="screen game">
        <header className="game-bar">
          <div className="game-meta">
            <p className="eyebrow">Imposter</p>
            <p className="score-live">Talk &amp; find them</p>
          </div>
          <div className={`timer ${urgent ? 'urgent' : ''}`}>{formatTime(secondsLeft)}</div>
          <button type="button" className="end-btn" onClick={stopRound}>
            Stop
          </button>
        </header>

        <div className="word-stage">
          <p className="word-label">Discussion time</p>
          <p className="word-one discuss">Ask questions. Vote later.</p>
        </div>
      </section>
    );
  }

  if (phase === 'ended') {
    return (
      <section className="screen ready">
        <p className="eyebrow">Time&apos;s up</p>
        <h1 className="ready-title">Round over</h1>
        <p className="tagline">Ready to show who the imposter was?</p>
        <button type="button" className="start-btn reveal" onClick={() => setPhase('reveal')}>
          Reveal imposter
        </button>
      </section>
    );
  }

  // reveal
  return (
    <section className="screen ready">
      <p className="eyebrow">The imposter was</p>
      <h1 className="ready-title reveal-name">{imposter?.name ?? '—'}</h1>
      <p className="tagline">
        The word was <strong>{secret?.word}</strong>. Hint was <strong>{secret?.hint}</strong>.
      </p>
      <button type="button" className="start-btn" onClick={() => setPhase('setup')}>
        Play again
      </button>
    </section>
  );
}
