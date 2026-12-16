import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { type WordItem, PRAISE_PHRASES } from '../data/curriculum';
import { PipMascot, type PipMood } from '../components/PipMascot';
import { soundEngine } from '../audio/soundEngine';

interface FeedPipLevelProps {
  words: WordItem[];
  choiceCount: 2 | 3;
  showPictureHints: boolean;
  onEarnStar: (word: WordItem) => void;
  onRoundComplete: (unlockedWord: WordItem) => void;
  onBack: () => void;
}

const ROUND_SIZE = 4;
const EXTRA_LETTERS = ['s', 'a', 't', 'p', 'n', 'm', 'd', 'o', 'c', 'b', 'g', 'u', 'i', 'e', 'h'];

export const FeedPipLevel: React.FC<FeedPipLevelProps> = ({
  words,
  choiceCount,
  showPictureHints,
  onEarnStar,
  onRoundComplete,
  onBack,
}) => {
  const cvcOnly = useMemo(() => words.filter((w) => w.letters.length === 3), [words]);
  const [subMode, setSubMode] = useState<'match' | 'spell'>('match');
  const [wordIdx, setWordIdx] = useState(0);
  const [stepInRound, setStepInRound] = useState(0);
  const [pipMood, setPipMood] = useState<PipMood>('happy');

  // Match mode state
  const [fadedIds, setFadedIds] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState(false);

  // Spell mode state
  const [spelledIndex, setSpelledIndex] = useState(0);
  const [wrongTiles, setWrongTiles] = useState<string[]>([]);
  const [spellHint, setSpellHint] = useState(false);

  const target = cvcOnly[wordIdx % cvcOnly.length];

  const matchChoices = useMemo(() => {
    const others = cvcOnly.filter((w) => w.id !== target.id);
    const list: WordItem[] = [target];
    let cursor = (wordIdx * 5 + 1) % others.length;
    while (list.length < choiceCount && others.length > 0) {
      const candidate = others[cursor % others.length];
      if (!list.some((x) => x.id === candidate.id)) {
        list.push(candidate);
      }
      cursor += 3;
    }
    const shift = wordIdx % list.length;
    return [...list.slice(shift), ...list.slice(0, shift)];
  }, [cvcOnly, target, wordIdx, choiceCount]);

  // Letter tiles for Spell mode: the target letters + 1 friendly distractor
  const spellTiles = useMemo(() => {
    const needed = target.letters[spelledIndex] || target.letters[0];
    const pool: string[] = [needed];
    for (const l of target.letters) {
      if (!pool.includes(l)) pool.push(l);
    }
    for (const extra of EXTRA_LETTERS) {
      if (pool.length >= 4) break;
      if (!pool.includes(extra)) pool.push(extra);
    }
    const shift = (wordIdx + spelledIndex) % pool.length;
    return [...pool.slice(shift), ...pool.slice(0, shift)];
  }, [target, spelledIndex, wordIdx]);

  const speakPrompt = useCallback(() => {
    setPipMood('listening');
    if (subMode === 'match') {
      soundEngine.playVoiceClip(`feed_${target.id}`, `Give Pip the ${target.word}!`);
    } else {
      soundEngine.playVoiceClip(`build_${target.id}`, `Let's build ${target.word}! Tap the first letter!`);
    }
  }, [subMode, target]);

  useEffect(() => {
    setFadedIds([]);
    setShowHint(false);
    setSolved(false);
    setSpelledIndex(0);
    setWrongTiles([]);
    setSpellHint(false);
    const t = window.setTimeout(speakPrompt, 260);
    return () => window.clearTimeout(t);
  }, [target, subMode, speakPrompt]);

  const completeWordSuccess = () => {
    setSolved(true);
    setPipMood('cheering');
    soundEngine.playSuccess();
    const praiseIdx = wordIdx % PRAISE_PHRASES.length;
    window.setTimeout(() => {
      soundEngine.playClipSequence([
        { key: `praise_${praiseIdx}`, fallback: PRAISE_PHRASES[praiseIdx] },
        { key: `word_${target.id}`, fallback: target.word },
      ]);
    }, 240);

    onEarnStar(target);
    const nextStep = stepInRound + 1;
    setStepInRound(nextStep);

    window.setTimeout(() => {
      if (nextStep >= ROUND_SIZE) {
        setStepInRound(0);
        onRoundComplete(target);
      }
      setWordIdx((i) => (i + 1) % cvcOnly.length);
    }, 2100);
  };

  const handleMatchTap = (choice: WordItem) => {
    if (solved) return;
    if (choice.id === target.id) {
      completeWordSuccess();
    } else {
      soundEngine.playGentleNudge();
      soundEngine.playClipSequence([
        { key: `word_${choice.id}`, fallback: choice.word },
        { key: `feed_${target.id}`, fallback: `Give Pip the ${target.word}!` },
      ]);
      setFadedIds((prev) => (prev.includes(choice.id) ? prev : [...prev, choice.id]));
      setShowHint(true);
    }
  };

  const handleTileTap = (letter: string) => {
    if (solved) return;
    const expected = target.letters[spelledIndex];
    if (letter === expected) {
      soundEngine.playPop();
      soundEngine.playVoiceClip(`phoneme_${letter}`, target.phoneticParts[spelledIndex] || letter);
      const nextIdx = spelledIndex + 1;
      setSpelledIndex(nextIdx);
      setWrongTiles([]);
      setSpellHint(false);
      if (nextIdx >= target.letters.length) {
        window.setTimeout(completeWordSuccess, 480);
      }
    } else {
      soundEngine.playGentleNudge();
      soundEngine.playVoiceClip('try_again', 'Good try!');
      setWrongTiles((prev) => (prev.includes(letter) ? prev : [...prev, letter]));
      setSpellHint(true);
    }
  };

  return (
    <div className="game-panel">
      <div className="game-header-row">
        <button type="button" id="level4-back-btn" className="icon-pill-btn" onClick={onBack}>
          ⬅ Home
        </button>

        <div className="round-dots" aria-label={`Progress: ${stepInRound} of ${ROUND_SIZE}`}>
          {Array.from({ length: ROUND_SIZE }).map((_, idx) => (
            <span key={idx} className={`round-dot ${idx < stepInRound ? 'filled' : ''}`}>
              {idx < stepInRound ? '⭐' : ''}
            </span>
          ))}
        </div>

        <div className="segmented" role="tablist" aria-label="Activity mode">
          <button
            type="button"
            id="mode-match-btn"
            className={subMode === 'match' ? 'active' : ''}
            onClick={() => setSubMode('match')}
          >
            🥣 Feed Pip
          </button>
          <button
            type="button"
            id="mode-spell-btn"
            className={subMode === 'spell' ? 'active' : ''}
            onClick={() => setSubMode('spell')}
          >
            🧩 Build Word
          </button>
        </div>
      </div>

      <div className="pip-host-row">
        <PipMascot mood={pipMood} size={108} onClick={speakPrompt} />
        <div className="speech-bubble">
          {subMode === 'match' ? (
            <>
              <span>Give me</span>
              <strong
                style={{
                  fontSize: '1.5em',
                  color: target.color,
                  background: '#ffffff',
                  padding: '2px 14px',
                  borderRadius: 14,
                  border: `3px solid ${target.color}`,
                }}
              >
                {target.word}
              </strong>
              {showPictureHints && <span style={{ fontSize: '1.4em' }}>{target.emoji}</span>}
            </>
          ) : (
            <>
              <span>Build</span>
              <strong style={{ fontSize: '1.45em', color: target.color }}>{target.word}</strong>
              <span style={{ fontSize: '1.45em' }}>{target.emoji}</span>
            </>
          )}
          <button
            type="button"
            id="level4-hear-btn"
            aria-label="Hear again"
            className="toy-btn toy-btn-sky"
            style={{ padding: '8px 14px', fontSize: '1.1rem', borderRadius: 16 }}
            onClick={() => soundEngine.playVoiceClip(`word_${target.id}`, target.word)}
          >
            🔊
          </button>
        </div>
      </div>

      {subMode === 'match' ? (
        <div className="choice-grid">
          {matchChoices.map((choice) => {
            const isTarget = choice.id === target.id;
            const isFaded = fadedIds.includes(choice.id);
            const isSolvedTarget = solved && isTarget;

            return (
              <button
                key={choice.id}
                type="button"
                id={`choice-${choice.id}`}
                className={`choice-card ${isFaded ? 'faded' : ''} ${showHint && isTarget ? 'hint-glow' : ''} ${
                  isSolvedTarget ? 'correct-pop' : ''
                }`}
                onClick={() => handleMatchTap(choice)}
              >
                <span style={{ fontSize: '5.2rem', lineHeight: 1 }} role="img" aria-label={choice.word}>
                  {choice.emoji}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '2.2rem',
                    fontWeight: 700,
                    color: 'var(--ink-primary)',
                  }}
                >
                  {choice.word}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, width: '100%' }}>
          <div style={{ fontSize: '5.5rem', lineHeight: 1 }} className={solved ? 'anim-dance' : ''}>
            {target.emoji}
          </div>

          <div className="spell-slots">
            {target.letters.map((letter, idx) => {
              const isFilled = idx < spelledIndex;
              const isCurrent = idx === spelledIndex && !solved;
              return (
                <div
                  key={idx}
                  className={`spell-slot ${isFilled ? 'filled' : ''} ${isCurrent ? 'current' : ''}`}
                >
                  {isFilled ? letter : ''}
                </div>
              );
            })}
          </div>

          <div className="letter-tile-row">
            {spellTiles.map((letter) => {
              const isExpected = letter === target.letters[spelledIndex];
              const isWrong = wrongTiles.includes(letter);
              return (
                <button
                  key={letter}
                  type="button"
                  id={`spell-tile-${letter}`}
                  className={`letter-tile ${isWrong ? 'faded' : ''} ${spellHint && isExpected ? 'hint-glow' : ''}`}
                  onClick={() => handleTileTap(letter)}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
