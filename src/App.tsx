import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CVC_WORDS, type WordItem, createCustomWord } from './data/curriculum';
import { soundEngine } from './audio/soundEngine';
import { PipMascot } from './components/PipMascot';
import { DanceParty } from './components/DanceParty';
import { ToyboxRoom } from './components/ToyboxRoom';
import { ParentCorner, type ParentSettings } from './components/ParentCorner';
import { WatchAndTapLevel } from './levels/WatchAndTapLevel';
import { SoundBubblesLevel } from './levels/SoundBubblesLevel';
import { WordTrainLevel } from './levels/WordTrainLevel';
import { FeedPipLevel } from './levels/FeedPipLevel';

type Screen = 'home' | 'level1' | 'level2' | 'level3' | 'level4' | 'toybox';
type Subject = 'english' | 'maths';

const STORAGE_KEY = 'downsapp_state_v1';

interface SavedState {
  stars: number;
  unlockedIds: string[];
  settings: ParentSettings;
  customWords: WordItem[];
}

const DEFAULT_SETTINGS: ParentSettings = {
  speechSpeed: 'clear',
  phonicsOrder: 'uk',
  choiceCount: 2,
  showPictureHints: true,
};

function loadInitialState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedState>;
      return {
        stars: parsed.stars ?? 0,
        unlockedIds: parsed.unlockedIds ?? ['cat', 'dog'],
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
        customWords: parsed.customWords ?? [],
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    stars: 0,
    unlockedIds: ['cat', 'dog'],
    settings: DEFAULT_SETTINGS,
    customWords: [],
  };
}

export function App() {
  const initial = useMemo(() => loadInitialState(), []);
  const [screen, setScreen] = useState<Screen>('home');
  const [subject, setSubject] = useState<Subject>('english');
  const [stars, setStars] = useState<number>(initial.stars);
  const [unlockedIds, setUnlockedIds] = useState<string[]>(initial.unlockedIds);
  const [settings, setSettings] = useState<ParentSettings>(initial.settings);
  const [customWords, setCustomWords] = useState<WordItem[]>(initial.customWords);
  const [muted, setMuted] = useState(false);

  // Overlays
  const [partyWord, setPartyWord] = useState<WordItem | null>(null);
  const [showParty, setShowParty] = useState(false);
  const [showParentCorner, setShowParentCorner] = useState(false);
  const [holdProgress, setHoldProgress] = useState(false);
  const holdTimerRef = useRef<number | null>(null);

  const allWords = useMemo(() => [...customWords, ...CVC_WORDS], [customWords]);

  // Sync speech rate & persistence
  useEffect(() => {
    const rate = settings.speechSpeed === 'slow' ? 0.85 : settings.speechSpeed === 'normal' ? 1.08 : 0.96;
    soundEngine.setSpeechRate(rate);
  }, [settings.speechSpeed]);

  useEffect(() => {
    try {
      const payload: SavedState = { stars, unlockedIds, settings, customWords };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [stars, unlockedIds, settings, customWords]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handleEarnStar = (word?: WordItem) => {
    setStars((s) => s + 1);
    if (word && !unlockedIds.includes(word.id)) {
      setUnlockedIds((prev) => [...prev, word.id]);
    }
  };

  const handleRoundComplete = (unlockedWord: WordItem) => {
    // Find a new toy to unlock if possible, otherwise celebrate unlockedWord
    const nextLocked = allWords.find((w) => !unlockedIds.includes(w.id));
    const reward = nextLocked || unlockedWord;
    if (!unlockedIds.includes(reward.id)) {
      setUnlockedIds((prev) => [...prev, reward.id]);
    }
    setPartyWord(reward);
    setShowParty(true);
  };

  // Child-safe hold-to-open Parent Corner (1.1s hold)
  const startParentHold = () => {
    setHoldProgress(true);
    holdTimerRef.current = window.setTimeout(() => {
      setHoldProgress(false);
      setShowParentCorner(true);
    }, 950);
  };

  const cancelParentHold = () => {
    setHoldProgress(false);
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const openLevel = (targetScreen: Screen, clipKey: string, fallbackText: string) => {
    soundEngine.playPop();
    soundEngine.playVoiceClip(clipKey, fallbackText);
    setScreen(targetScreen);
  };

  return (
    <div className="app-shell">
      {/* Gentle drifting sky clouds */}
      <div className="sky-clouds" aria-hidden="true">
        <div className="cloud cloud-1" />
        <div className="cloud cloud-2" />
      </div>

      {/* Top Navigation Bar */}
      <header className="top-bar">
        <button
          type="button"
          id="brand-home-btn"
          className="brand-pill"
          onClick={() => {
            soundEngine.stopSpeech();
            soundEngine.playPop();
            setScreen('home');
          }}
        >
          <span style={{ fontSize: '1.6rem' }}>☀️</span>
          <span>Downsapp</span>
        </button>

        <div className="top-actions">
          <div className="star-counter" aria-label={`${stars} stars earned`}>
            <span>⭐</span>
            <span>{stars}</span>
          </div>

          <button
            type="button"
            id="top-toybox-btn"
            className="icon-pill-btn"
            onClick={() => {
              soundEngine.playPop();
              setScreen('toybox');
            }}
          >
            🧸 Toybox ({unlockedIds.length})
          </button>

          <button
            type="button"
            id="top-mute-btn"
            className="icon-pill-btn"
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            onClick={handleToggleMute}
          >
            {muted ? '🔇' : '🔊'}
          </button>

          <button
            type="button"
            id="parent-corner-btn"
            className="icon-pill-btn"
            title="Hold to open Parent Corner"
            onPointerDown={startParentHold}
            onPointerUp={cancelParentHold}
            onPointerLeave={cancelParentHold}
            onClick={(e) => {
              // Also allow keyboard Enter/Space access for accessibility
              if (e.detail === 0) setShowParentCorner(true);
            }}
            style={{
              background: holdProgress ? '#fff4cc' : '#ffffff',
              fontSize: '0.95rem',
            }}
          >
            🔒 {holdProgress ? 'Keep holding...' : 'Parents'}
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="stage-container">
        {screen === 'home' && (
          <>
            <section className="home-hero">
              <div className="home-hero-text">
                <h1>Hi! Ready to play &amp; read with Pip?</h1>
                <p>
                  Tap a bright world below! Start with <strong>Watch &amp; Tap</strong> whole words, pop musical{' '}
                  <strong>Sound Bubbles</strong>, and blend 3-letter words on the <strong>Word Train</strong>.
                </p>
                <button
                  type="button"
                  id="quick-play-show-btn"
                  className="toy-btn toy-btn-sunny"
                  onClick={() => openLevel('level1', 'level1_intro', 'Yay! Time for Watch and Tap!')}
                >
                  ▶ Start the Show!
                </button>
              </div>
              <PipMascot
                mood="happy"
                size={138}
                onClick={() => {
                  soundEngine.playSuccess();
                  soundEngine.playVoiceClip('welcome', "Hi! I'm Pip! Let's play and read together!");
                }}
              />
            </section>

            {/* Subject Switcher: English & Maths */}
            <div className="subject-tabs" role="tablist" aria-label="Choose Subject">
              <button
                type="button"
                id="tab-english"
                role="tab"
                aria-selected={subject === 'english'}
                className={`subject-tab ${subject === 'english' ? 'active-english' : ''}`}
                onClick={() => {
                  soundEngine.playPop();
                  setSubject('english');
                }}
              >
                📖 English Worlds
              </button>
              <button
                type="button"
                id="tab-maths"
                role="tab"
                aria-selected={subject === 'maths'}
                className={`subject-tab ${subject === 'maths' ? 'active-maths' : ''}`}
                onClick={() => {
                  soundEngine.playPop();
                  setSubject('maths');
                }}
              >
                🔢 Maths Worlds
              </button>
            </div>

            {subject === 'english' ? (
              <section className="level-grid" aria-label="English Learning Levels">
                <button
                  type="button"
                  id="card-level-1"
                  className="level-card"
                  style={{ '--card-shadow': '#f3c969' } as React.CSSProperties}
                  onClick={() => openLevel('level1', 'level1_intro', 'Yay! Time for Watch and Tap!')}
                >
                  <div className="level-icon-badge" style={{ background: '#FFF3C4' }}>
                    📺
                  </div>
                  <div className="level-meta">
                    <span className="level-step-label" style={{ color: '#d97706' }}>
                      Level 1 · Whole Words
                    </span>
                    <h2 className="level-title">Watch &amp; Tap!</h2>
                    <p className="level-desc">Interactive picture show — see whole words come alive with one tap.</p>
                  </div>
                </button>

                <button
                  type="button"
                  id="card-level-2"
                  className="level-card"
                  style={{ '--card-shadow': '#8fd3e8' } as React.CSSProperties}
                  onClick={() => openLevel('level2', 'level2_intro', "Let's pop some Sound Bubbles!")}
                >
                  <div className="level-icon-badge" style={{ background: '#DFF4FF' }}>
                    🫧
                  </div>
                  <div className="level-meta">
                    <span className="level-step-label" style={{ color: '#0284c7' }}>
                      Level 2 · Visual Phonics
                    </span>
                    <h2 className="level-title">Sound Bubbles</h2>
                    <p className="level-desc">Pop floating musical letter bubbles anchored to friendly pictures.</p>
                  </div>
                </button>

                <button
                  type="button"
                  id="card-level-3"
                  className="level-card"
                  style={{ '--card-shadow': '#f7a595' } as React.CSSProperties}
                  onClick={() => openLevel('level3', 'level3_intro', 'All aboard the Word Train!')}
                >
                  <div className="level-icon-badge" style={{ background: '#FFE5E0' }}>
                    🚂
                  </div>
                  <div className="level-meta">
                    <span className="level-step-label" style={{ color: '#e11d48' }}>
                      Level 3 · 3-Letter Blending
                    </span>
                    <h2 className="level-title">Word Train</h2>
                    <p className="level-desc">Tap c · a · t carriages and snap them together to read 3-letter words!</p>
                  </div>
                </button>

                <button
                  type="button"
                  id="card-level-4"
                  className="level-card"
                  style={{ '--card-shadow': '#8be0d7' } as React.CSSProperties}
                  onClick={() => openLevel('level4', 'level4_intro', "Let's feed Pip and build words!")}
                >
                  <div className="level-icon-badge" style={{ background: '#DCFBF7' }}>
                    🥣
                  </div>
                  <div className="level-meta">
                    <span className="level-step-label" style={{ color: '#0d9488' }}>
                      Level 4 · Read &amp; Build
                    </span>
                    <h2 className="level-title">Feed Pip &amp; Spell</h2>
                    <p className="level-desc">Match 3-letter words for Pip and tap chunky letter tiles to spell.</p>
                  </div>
                </button>
              </section>
            ) : (
              <section
                className="game-panel"
                style={{ textAlign: 'center', padding: '36px 26px', maxWidth: 720 }}
                aria-label="Maths Worlds Coming Next"
              >
                <div style={{ fontSize: '4.2rem', lineHeight: 1 }}>🔢✨</div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', margin: '4px 0' }}>
                  Maths Worlds — Coming Next!
                </h2>
                <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '1.08rem', maxWidth: 520 }}>
                  Built with the same visual, musical, single-tap approach: <strong>Counting Pop (1–5)</strong>,{' '}
                  <strong>Numicon Visual Patterns</strong>, and <strong>Pip&apos;s Fruit Basket Addition</strong>.
                </p>
                <button
                  type="button"
                  className="toy-btn toy-btn-sky"
                  onClick={() => setSubject('english')}
                >
                  📖 Back to English Worlds
                </button>
              </section>
            )}
          </>
        )}

        {screen === 'level1' && (
          <WatchAndTapLevel
            words={allWords}
            onEarnStar={handleEarnStar}
            onRoundComplete={handleRoundComplete}
            onBack={() => {
              soundEngine.stopSpeech();
              setScreen('home');
            }}
          />
        )}

        {screen === 'level2' && (
          <SoundBubblesLevel
            phonicsOrder={settings.phonicsOrder}
            choiceCount={settings.choiceCount}
            onEarnStar={handleEarnStar}
            onRoundComplete={handleRoundComplete}
            onBack={() => {
              soundEngine.stopSpeech();
              setScreen('home');
            }}
          />
        )}

        {screen === 'level3' && (
          <WordTrainLevel
            words={allWords}
            onEarnStar={handleEarnStar}
            onRoundComplete={handleRoundComplete}
            onBack={() => {
              soundEngine.stopSpeech();
              setScreen('home');
            }}
          />
        )}

        {screen === 'level4' && (
          <FeedPipLevel
            words={allWords}
            choiceCount={settings.choiceCount}
            showPictureHints={settings.showPictureHints}
            onEarnStar={handleEarnStar}
            onRoundComplete={handleRoundComplete}
            onBack={() => {
              soundEngine.stopSpeech();
              setScreen('home');
            }}
          />
        )}

        {screen === 'toybox' && (
          <ToyboxRoom
            allWords={allWords}
            unlockedIds={unlockedIds}
            onBack={() => {
              soundEngine.stopSpeech();
              setScreen('home');
            }}
          />
        )}
      </main>

      {/* Dance Party Celebration Overlay */}
      {showParty && (
        <DanceParty
          unlockedWord={partyWord}
          starsEarned={4}
          onContinue={() => {
            soundEngine.stopSpeech();
            setShowParty(false);
          }}
          onOpenToybox={() => {
            soundEngine.stopSpeech();
            setShowParty(false);
            setScreen('toybox');
          }}
        />
      )}

      {/* Parent Corner Settings Modal */}
      {showParentCorner && (
        <ParentCorner
          settings={settings}
          customWords={customWords}
          stars={stars}
          unlockedCount={unlockedIds.length}
          onUpdateSettings={setSettings}
          onAddCustomWord={(word, emoji, customAudioDataUrl) => {
            const created = createCustomWord(word, emoji, customAudioDataUrl);
            setCustomWords((prev) => [created, ...prev]);
            setUnlockedIds((prev) => [...prev, created.id]);
          }}
          onRemoveCustomWord={(id) => {
            setCustomWords((prev) => prev.filter((w) => w.id !== id));
          }}
          onResetProgress={() => {
            setStars(0);
            setUnlockedIds(['cat', 'dog']);
          }}
          onClose={() => setShowParentCorner(false)}
        />
      )}
    </div>
  );
}

export default App;
