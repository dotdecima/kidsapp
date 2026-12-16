import React, { useState } from 'react';
import type { WordItem } from '../data/curriculum';

export interface ParentSettings {
  speechSpeed: 'slow' | 'clear' | 'normal';
  phonicsOrder: 'uk' | 'az';
  choiceCount: 2 | 3;
  showPictureHints: boolean;
}

interface ParentCornerProps {
  settings: ParentSettings;
  customWords: WordItem[];
  stars: number;
  unlockedCount: number;
  onUpdateSettings: (next: ParentSettings) => void;
  onAddCustomWord: (word: string, emoji: string, customAudioDataUrl?: string) => void;
  onRemoveCustomWord: (id: string) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const FAMILY_EMOJIS = ['💛', '👩', '👨', '👧', '👦', '🧸', '🚗', '🐶', '⚽', '🎵'];

export const ParentCorner: React.FC<ParentCornerProps> = ({
  settings,
  customWords,
  stars,
  unlockedCount,
  onUpdateSettings,
  onAddCustomWord,
  onRemoveCustomWord,
  onResetProgress,
  onClose,
}) => {
  const [newWord, setNewWord] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('💛');
  const [recording, setRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<string | undefined>(undefined);
  const [recorderRef, setRecorderRef] = useState<MediaRecorder | null>(null);

  const handleToggleRecord = async () => {
    if (recording && recorderRef) {
      recorderRef.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            setRecordedAudio(reader.result);
          }
        };
        reader.readAsDataURL(blob);
      };
      mr.start();
      setRecorderRef(mr);
      setRecording(true);
    } catch {
      // Microphone permission declined or unavailable
      setRecording(false);
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newWord.trim();
    if (!cleaned) return;
    onAddCustomWord(cleaned, selectedEmoji, recordedAudio);
    setNewWord('');
    setRecordedAudio(undefined);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Parent Corner Settings">
      <div className="parent-modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.7rem' }}>
            👨‍👩‍👧 Parent & Carer Corner
          </h2>
          <button
            type="button"
            id="parent-close-btn"
            className="icon-pill-btn"
            onClick={onClose}
            style={{ padding: '8px 16px' }}
          >
            ✕ Done
          </button>
        </div>

        <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
          Tailor Downsapp to your child&apos;s pace. Research shows starting with familiar whole words (including family
          names!) and clear, unhurried speech builds the fastest reading confidence.
        </p>

        {/* Speech Speed */}
        <div className="setting-row">
          <div>
            <strong>Voice Speed</strong>
            <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>British English clear pronunciation</div>
          </div>
          <div className="segmented">
            {(['slow', 'clear', 'normal'] as const).map((speed) => (
              <button
                key={speed}
                type="button"
                className={settings.speechSpeed === speed ? 'active' : ''}
                onClick={() => onUpdateSettings({ ...settings, speechSpeed: speed })}
              >
                {speed === 'slow' ? 'Slow' : speed === 'clear' ? 'Clear' : 'Normal'}
              </button>
            ))}
          </div>
        </div>

        {/* Phonics Order */}
        <div className="setting-row">
          <div>
            <strong>Phonics Letter Order</strong>
            <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>UK Phase 2 (s, a, t, p, i, n) or A–Z</div>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={settings.phonicsOrder === 'uk' ? 'active' : ''}
              onClick={() => onUpdateSettings({ ...settings, phonicsOrder: 'uk' })}
            >
              UK (s,a,t,p)
            </button>
            <button
              type="button"
              className={settings.phonicsOrder === 'az' ? 'active' : ''}
              onClick={() => onUpdateSettings({ ...settings, phonicsOrder: 'az' })}
            >
              A – Z
            </button>
          </div>
        </div>

        {/* Number of choices */}
        <div className="setting-row">
          <div>
            <strong>Choices on Screen</strong>
            <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>Start with 2 for less overwhelm</div>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={settings.choiceCount === 2 ? 'active' : ''}
              onClick={() => onUpdateSettings({ ...settings, choiceCount: 2 })}
            >
              2 Big Cards
            </button>
            <button
              type="button"
              className={settings.choiceCount === 3 ? 'active' : ''}
              onClick={() => onUpdateSettings({ ...settings, choiceCount: 3 })}
            >
              3 Cards
            </button>
          </div>
        </div>

        {/* Picture Hints in Level 4 */}
        <div className="setting-row">
          <div>
            <strong>Level 4 Picture Hints</strong>
            <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
              Turn OFF once ready for pure word reading
            </div>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={settings.showPictureHints ? 'active' : ''}
              onClick={() => onUpdateSettings({ ...settings, showPictureHints: true })}
            >
              Show Hint
            </button>
            <button
              type="button"
              className={!settings.showPictureHints ? 'active' : ''}
              onClick={() => onUpdateSettings({ ...settings, showPictureHints: false })}
            >
              Word Only
            </button>
          </div>
        </div>

        {/* Custom Family Words */}
        <div style={{ background: '#fff8ec', borderRadius: 20, padding: 16, border: '2px solid #ffe4b5' }}>
          <strong style={{ display: 'block', marginBottom: 6 }}>💛 Add Family & Favourite Words (Level 1)</strong>
          <p style={{ margin: '0 0 10px', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
            Add your child&apos;s name, Mum, Dad, or a favourite toy — they appear right at the start of Watch &amp; Tap!
          </p>

          <form onSubmit={handleAdd} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              placeholder="e.g. mum, dad, leo..."
              maxLength={14}
              style={{
                flex: 1,
                minWidth: 140,
                padding: '10px 14px',
                borderRadius: 14,
                border: '2px solid #e2ecf5',
                fontFamily: 'var(--font-body)',
                fontSize: '1rem',
              }}
            />
            <button
              type="button"
              onClick={handleToggleRecord}
              className={`toy-btn ${recording ? 'toy-btn-coral' : 'toy-btn-sunny'}`}
              style={{ padding: '10px 14px', fontSize: '0.95rem', borderRadius: 14 }}
              title="Record your own voice saying this word!"
            >
              {recording ? '⏹ Stop' : recordedAudio ? '🎤 Re-record' : '🎤 Record Voice'}
            </button>
            <button
              type="submit"
              className="toy-btn toy-btn-meadow"
              style={{ padding: '10px 18px', fontSize: '1rem', borderRadius: 14 }}
            >
              + Add
            </button>
          </form>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {FAMILY_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setSelectedEmoji(em)}
                style={{
                  fontSize: '1.35rem',
                  padding: '4px 8px',
                  borderRadius: 10,
                  background: selectedEmoji === em ? '#ffb703' : '#ffffff',
                  border: '2px solid #f0e0c0',
                }}
              >
                {em}
              </button>
            ))}
          </div>

          {customWords.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              {customWords.map((cw) => (
                <span
                  key={cw.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    background: '#ffffff',
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: '2px solid #f9c74f',
                    fontWeight: 600,
                  }}
                >
                  {cw.emoji} {cw.word}
                  <button
                    type="button"
                    aria-label={`Remove ${cw.word}`}
                    onClick={() => onRemoveCustomWord(cw.id)}
                    style={{ color: '#e63946', fontWeight: 700, padding: '0 4px' }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Progress & Reset */}
        <div className="setting-row">
          <div>
            <strong>Progress:</strong> ⭐ {stars} stars · 🧸 {unlockedCount} toys unlocked
          </div>
          <button
            type="button"
            onClick={onResetProgress}
            style={{
              color: '#dc2626',
              fontSize: '0.9rem',
              fontWeight: 600,
              padding: '6px 12px',
              borderRadius: 10,
              background: '#fee2e2',
            }}
          >
            Reset Stars
          </button>
        </div>
      </div>
    </div>
  );
};
