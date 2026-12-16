import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CVC_WORDS, type WordItem, createCustomWord } from './data/curriculum';
import { soundEngine } from './audio/soundEngine';
import { TeacherHost, type TeacherProfile } from './components/TeacherHost';
import { DanceParty } from './components/DanceParty';
import { ToyboxRoom } from './components/ToyboxRoom';
import { ParentCorner, type ParentSettings } from './components/ParentCorner';
import { WatchAndTapLevel } from './levels/WatchAndTapLevel';
import { SoundBubblesLevel } from './levels/SoundBubblesLevel';
import { WordTrainLevel } from './levels/WordTrainLevel';
import { FeedPipLevel } from './levels/FeedPipLevel';

type Screen = 'home' | 'level1' | 'level2' | 'level3' | 'level4' | 'toybox' | 'maths';

const STORAGE_KEY = 'downsapp_state_v1';

interface SavedState {
  stars: number;
  unlockedIds: string[];
  settings: ParentSettings;
  teacherProfile: TeacherProfile;
  customWords: WordItem[];
}

const DEFAULT_SETTINGS: ParentSettings = {
  speechSpeed: 'clear',
  phonicsOrder: 'uk',
  choiceCount: 2,
  showPictureHints: true,
};

const DEFAULT_TEACHER: TeacherProfile = {
  mode: 'maya',
  parentName: 'Mum',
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
        teacherProfile: { ...DEFAULT_TEACHER, ...(parsed.teacherProfile || {}) },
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
    teacherProfile: DEFAULT_TEACHER,
    customWords: [],
  };
}

export function App() {
  const initial = useMemo(() => loadInitialState(), []);
  const [screen, setScreen] = useState<Screen>('home');
  const [stars, setStars] = useState<number>(initial.stars);
  const [unlockedIds, setUnlockedIds] = useState<string[]>(initial.unlockedIds);
  const [settings, setSettings] = useState<ParentSettings>(initial.settings);
  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile>(initial.teacherProfile);
  const [customWords, setCustomWords] = useState<WordItem[]>(initial.customWords);
  const [muted, setMuted] = useState(false);

  // Overlays
  const [partyWord, setPartyWord] = useState<WordItem | null>(null);
  const [showParty, setShowParty] = useState(false);
  const [showParentCorner, setShowParentCorner] = useState(false);
  const [holdProgress, setHoldProgress] = useState(false);
  const holdTimerRef = useRef<number | null>(null);

  const allWords = useMemo(() => [...customWords, ...CVC_WORDS], [customWords]);

  useEffect(() => {
    const rate = settings.speechSpeed === 'slow' ? 0.85 : settings.speechSpeed === 'normal' ? 1.08 : 0.96;
    soundEngine.setSpeechRate(rate);
  }, [settings.speechSpeed]);

  useEffect(() => {
    try {
      const payload: SavedState = { stars, unlockedIds, settings, teacherProfile, customWords };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [stars, unlockedIds, settings, teacherProfile, customWords]);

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
    const nextLocked = allWords.find((w) => !unlockedIds.includes(w.id));
    const reward = nextLocked || unlockedWord;
    if (!unlockedIds.includes(reward.id)) {
      setUnlockedIds((prev) => [...prev, reward.id]);
    }
    setPartyWord(reward);
    setShowParty(true);
  };

  const startParentHold = () => {
    setHoldProgress(true);
    holdTimerRef.current = window.setTimeout(() => {
      setHoldProgress(false);
      setShowParentCorner(true);
    }, 850);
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

  const goHome = () => {
    soundEngine.stopSpeech();
    soundEngine.playPop();
    setScreen('home');
  };

  const teacherGreeting =
    teacherProfile.mode === 'parent' && teacherProfile.parentPhotoUrl
      ? `Hi! Let's play with ${teacherProfile.parentName || 'Mum'}!`
      : "Hi! Tap a picture to play!";

  return (
    <div className="show-shell">
      <div className="sky-clouds" aria-hidden="true">
        <div className="cloud cloud-1" />
        <div className="cloud cloud-2" />
      </div>

      {/* Quiet, Uncluttered Corner HUD */}
      <header className="corner-hud">
        <div className="hud-group">
          {screen !== 'home' ? (
            <button type="button" id="hud-home-btn" className="hud-circle-btn" aria-label="Home" onClick={goHome}>
              🏠 Home
            </button>
          ) : (
            <button
              type="button"
              id="top-toybox-btn"
              className="hud-circle-btn"
              onClick={() => {
                soundEngine.playPop();
                setScreen('toybox');
              }}
            >
              🧸 {unlockedIds.length}
            </button>
          )}
        </div>

        <div className="hud-group">
          <div className="hud-star-badge" aria-label={`${stars} stars earned`}>
            <span>⭐</span>
            <span>{stars}</span>
          </div>

          <button
            type="button"
            id="top-mute-btn"
            className="hud-circle-btn"
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            onClick={handleToggleMute}
          >
            {muted ? '🔇' : '🔊'}
          </button>

          <button
            type="button"
            id="parent-corner-btn"
            className="hud-circle-btn"
            title="Hold to open Parent Corner & upload Mum/Dad teacher photo"
            onPointerDown={startParentHold}
            onPointerUp={cancelParentHold}
            onPointerLeave={cancelParentHold}
            onClick={(e) => {
              if (e.detail === 0) setShowParentCorner(true);
            }}
            style={{
              background: holdProgress ? '#fff4cc' : 'rgba(255, 255, 255, 0.92)',
              fontSize: '0.95rem',
            }}
          >
            🔒 {holdProgress ? 'Hold...' : 'Parents'}
          </button>
        </div>
      </header>

      {/* Main Full-Screen Teacher Stage */}
      <main className="teacher-stage">
        {screen === 'home' && (
          <div className="lesson-stage" style={{ justifyContent: 'center', gap: 18 }}>
            <div className="teacher-stage-top">
              <TeacherHost
                profile={teacherProfile}
                mood="waving"
                size={172}
                onClick={() => {
                  soundEngine.playSuccess();
                  soundEngine.playVoiceClip('welcome', "Hi! Let's play and read together!");
                }}
              />
              <h1 className="teacher-prompt-pill" style={{ margin: 0 }}>
                <span>{teacherGreeting}</span>
              </h1>
            </div>

            {/* 4 Giant Picture-First Tiles (Zero clutter!) */}
            <section className="home-picture-grid" aria-label="Choose a game">
              <button
                type="button"
                id="card-level-1"
                className="home-big-tile"
                style={
                  {
                    '--tile-bg': '#FFF7D6',
                    '--tile-border': '#FFB703',
                    '--tile-shadow': '#E09F00',
                  } as React.CSSProperties
                }
                onClick={() => openLevel('level1', 'level1_intro', 'Yay! Time for Watch and Tap!')}
              >
                <span className="home-step-badge">1</span>
                <span className="home-big-emoji" role="img" aria-hidden="true">
                  📺
                </span>
                <span className="home-big-label">Watch &amp; Tap</span>
              </button>

              <button
                type="button"
                id="card-level-2"
                className="home-big-tile"
                style={
                  {
                    '--tile-bg': '#E3F6FF',
                    '--tile-border': '#219EBC',
                    '--tile-shadow': '#147791',
                  } as React.CSSProperties
                }
                onClick={() => openLevel('level2', 'level2_intro', "Let's pop some Sound Bubbles!")}
              >
                <span className="home-step-badge">2</span>
                <span className="home-big-emoji" role="img" aria-hidden="true">
                  🫧
                </span>
                <span className="home-big-label">Sound Bubbles</span>
              </button>

              <button
                type="button"
                id="card-level-3"
                className="home-big-tile"
                style={
                  {
                    '--tile-bg': '#FFE9E4',
                    '--tile-border': '#FB6F54',
                    '--tile-shadow': '#D44D33',
                  } as React.CSSProperties
                }
                onClick={() => openLevel('level3', 'level3_intro', 'All aboard the Word Train!')}
              >
                <span className="home-step-badge">3</span>
                <span className="home-big-emoji" role="img" aria-hidden="true">
                  🚂
                </span>
                <span className="home-big-label">Word Train</span>
              </button>

              <button
                type="button"
                id="card-level-4"
                className="home-big-tile"
                style={
                  {
                    '--tile-bg': '#E2FBF7',
                    '--tile-border': '#2EC4B6',
                    '--tile-shadow': '#1D9A8E',
                  } as React.CSSProperties
                }
                onClick={() => openLevel('level4', 'level4_intro', "Let's read and build words!")}
              >
                <span className="home-step-badge">4</span>
                <span className="home-big-emoji" role="img" aria-hidden="true">
                  🧩
                </span>
                <span className="home-big-label">Read &amp; Spell</span>
              </button>
            </section>

            {/* Quick Quiet Footer Pills: Maths Preview & Upload Parent Teacher Shortcut */}
            <div className="lesson-subbar" style={{ marginTop: 4 }}>
              <button
                type="button"
                id="tab-maths"
                className="hud-circle-btn"
                style={{ height: 42, fontSize: '0.98rem' }}
                onClick={() => {
                  soundEngine.playPop();
                  setScreen('maths');
                }}
              >
                🔢 Maths (Next!)
              </button>
            </div>
          </div>
        )}

        {screen === 'maths' && (
          <div className="lesson-stage" style={{ justifyContent: 'center', gap: 18 }}>
            <TeacherHost profile={teacherProfile} mood="waving" size={160} />
            <div className="teacher-prompt-pill">🔢 Maths Show — Coming Next!</div>
            <p style={{ margin: 0, textAlign: 'center', maxWidth: 480, color: 'var(--ink-secondary)', fontSize: '1.08rem' }}>
              Counting Pop (1–5), Visual Numicon Patterns, and Fruit Basket Addition with your teacher!
            </p>
            <button type="button" className="toy-btn toy-btn-sky" onClick={goHome}>
              🏠 Back to English
            </button>
          </div>
        )}

        {screen === 'level1' && (
          <WatchAndTapLevel
            teacherProfile={teacherProfile}
            words={allWords}
            onEarnStar={handleEarnStar}
            onRoundComplete={handleRoundComplete}
          />
        )}

        {screen === 'level2' && (
          <SoundBubblesLevel
            teacherProfile={teacherProfile}
            phonicsOrder={settings.phonicsOrder}
            choiceCount={settings.choiceCount}
            onEarnStar={handleEarnStar}
            onRoundComplete={handleRoundComplete}
          />
        )}

        {screen === 'level3' && (
          <WordTrainLevel
            teacherProfile={teacherProfile}
            words={allWords}
            onEarnStar={handleEarnStar}
            onRoundComplete={handleRoundComplete}
          />
        )}

        {screen === 'level4' && (
          <FeedPipLevel
            teacherProfile={teacherProfile}
            words={allWords}
            choiceCount={settings.choiceCount}
            showPictureHints={settings.showPictureHints}
            onEarnStar={handleEarnStar}
            onRoundComplete={handleRoundComplete}
          />
        )}

        {screen === 'toybox' && (
          <ToyboxRoom teacherProfile={teacherProfile} allWords={allWords} unlockedIds={unlockedIds} />
        )}
      </main>

      {showParty && (
        <DanceParty
          teacherProfile={teacherProfile}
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

      {showParentCorner && (
        <ParentCorner
          settings={settings}
          teacherProfile={teacherProfile}
          customWords={customWords}
          stars={stars}
          unlockedCount={unlockedIds.length}
          onUpdateSettings={setSettings}
          onUpdateTeacher={setTeacherProfile}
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
