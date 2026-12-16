import React, { useState } from 'react';
import type { WordItem } from '../data/curriculum';
import { TeacherHost, type TeacherProfile } from './TeacherHost';

export interface ParentSettings {
  speechSpeed: 'slow' | 'clear' | 'normal';
  phonicsOrder: 'uk' | 'az';
  choiceCount: 2 | 3;
  showPictureHints: boolean;
}

interface ParentCornerProps {
  settings: ParentSettings;
  teacherProfile: TeacherProfile;
  customWords: WordItem[];
  stars: number;
  unlockedCount: number;
  onUpdateSettings: (next: ParentSettings) => void;
  onUpdateTeacher: (next: TeacherProfile) => void;
  onAddCustomWord: (word: string, emoji: string, customAudioDataUrl?: string) => void;
  onRemoveCustomWord: (id: string) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const FAMILY_EMOJIS = ['💛', '👩', '👨', '👧', '👦', '🧸', '🚗', '🐶', '⚽', '🎵'];

// Compress uploaded photo cleanly into a square 280x280 JPEG data URL for fast localStorage saving
function resizePhotoToSquare(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 280;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No canvas context'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = reject;
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const ParentCorner: React.FC<ParentCornerProps> = ({
  settings,
  teacherProfile,
  customWords,
  stars,
  unlockedCount,
  onUpdateSettings,
  onUpdateTeacher,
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

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizePhotoToSquare(file);
      onUpdateTeacher({
        ...teacherProfile,
        mode: 'parent',
        parentPhotoUrl: dataUrl,
      });
    } catch {
      // ignore invalid image
    }
  };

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
            👨‍👩‍👧 Parent &amp; Carer Corner
          </h2>
          <button
            type="button"
            id="parent-close-btn"
            className="hud-circle-btn"
            onClick={onClose}
            style={{ height: 42, fontSize: '1rem' }}
          >
            ✕ Done
          </button>
        </div>

        {/* Upload Parent as Teacher Section */}
        <div style={{ background: '#eef8ff', borderRadius: 22, padding: 16, border: '2px solid #c9e6fc' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <strong style={{ display: 'block', fontSize: '1.08rem' }}>👩‍🏫 Who is Teaching?</strong>
              <span style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                Use animated Teacher Maya, or upload a photo of Mum / Dad as the on-screen teacher!
              </span>
            </div>
            <div className="segmented">
              <button
                type="button"
                id="teacher-mode-maya"
                className={teacherProfile.mode === 'maya' ? 'active' : ''}
                onClick={() => onUpdateTeacher({ ...teacherProfile, mode: 'maya' })}
              >
                Teacher Maya
              </button>
              <button
                type="button"
                id="teacher-mode-parent"
                className={teacherProfile.mode === 'parent' ? 'active' : ''}
                onClick={() => onUpdateTeacher({ ...teacherProfile, mode: 'parent' })}
              >
                Parent Photo
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 14, flexWrap: 'wrap' }}>
            <TeacherHost profile={teacherProfile} mood="waving" size={92} />

            <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                type="text"
                id="parent-teacher-name-input"
                value={teacherProfile.parentName}
                onChange={(e) => onUpdateTeacher({ ...teacherProfile, parentName: e.target.value })}
                placeholder="Teacher name (e.g. Mum, Dad)"
                maxLength={18}
                style={{
                  padding: '10px 14px',
                  borderRadius: 14,
                  border: '2px solid #c9e6fc',
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.98rem',
                }}
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <label
                  htmlFor="parent-photo-upload"
                  className="toy-btn toy-btn-sky"
                  style={{ padding: '9px 16px', fontSize: '0.95rem', borderRadius: 14, cursor: 'pointer' }}
                >
                  📷 {teacherProfile.parentPhotoUrl ? 'Change Photo' : 'Upload Mum / Dad Photo'}
                </label>
                <input
                  id="parent-photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  style={{ display: 'none' }}
                />
                {teacherProfile.parentPhotoUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateTeacher({ ...teacherProfile, mode: 'maya', parentPhotoUrl: undefined })
                    }
                    style={{
                      padding: '8px 12px',
                      borderRadius: 12,
                      background: '#fee2e2',
                      color: '#dc2626',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Speech Speed */}
        <div className="setting-row">
          <div>
            <strong>Voice Speed</strong>
            <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>British neural voice speed</div>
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
            <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>UK Phase 2 (s, a, t, p) or A–Z</div>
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
          <strong style={{ display: 'block', marginBottom: 6 }}>💛 Add Family &amp; Favourite Words (Level 1)</strong>
          <p style={{ margin: '0 0 10px', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
            Add your child&apos;s name, Mum, Dad, or a favourite toy — and record your own voice!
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
