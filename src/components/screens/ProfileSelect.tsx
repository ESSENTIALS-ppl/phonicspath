/**
 * ProfileSelect.tsx — Multi-Child Profile Selection
 *
 * Landing screen with up to 4 avatar cards in horizontal scroll.
 * Each profile has a chosen animal avatar (8 options), custom name,
 * and unique Phonics Town progress.
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2 } from 'lucide-react';
import { db, type Profile, type AnimalAvatar } from '@/db/database';
import { useAppStore } from '@/stores/useAppStore';
import { useAudio } from '@/hooks/useAudio';
import { useHaptic } from '@/hooks/useHaptic';

/* ── Avatar Data ─────────────────────────────────────────── */

const AVATARS: { id: AnimalAvatar; emoji: string; label: string }[] = [
  { id: 'bear', emoji: '🐻', label: 'Bear' },
  { id: 'frog', emoji: '🐸', label: 'Frog' },
  { id: 'fox', emoji: '🦊', label: 'Fox' },
  { id: 'owl', emoji: '🦉', label: 'Owl' },
  { id: 'bunny', emoji: '🐰', label: 'Bunny' },
  { id: 'penguin', emoji: '🐧', label: 'Penguin' },
  { id: 'lion', emoji: '🦁', label: 'Lion' },
  { id: 'cat', emoji: '🐱', label: 'Cat' },
];

function getAvatarEmoji(avatar: AnimalAvatar): string {
  return AVATARS.find((a) => a.id === avatar)?.emoji ?? '🐻';
}

/* ── Component ───────────────────────────────────────────── */

export function ProfileSelect() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<AnimalAvatar>('bear');
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const { setCurrentProfile, setScreen, settings } = useAppStore();
  const { playUI } = useAudio();
  const { vibrate } = useHaptic();

  // Load profiles
  useEffect(() => {
    const load = async () => {
      const all = await db.profiles.toArray();
      setProfiles(all);
    };
    load();
  }, []);

  const handleSelectProfile = async (profile: Profile) => {
    playUI('tap');
    vibrate('tap');
    // Update last session time
    if (profile.id) {
      await db.profiles.update(profile.id, { lastSessionAt: Date.now() });
    }
    setCurrentProfile(profile);
    setScreen('phonics-town');
  };

  const handleCreateProfile = async () => {
    if (!newName.trim()) return;
    playUI('celebrate');
    vibrate('celebrate');

    const newProfile: Omit<Profile, 'id'> = {
      name: newName.trim(),
      avatar: selectedAvatar,
      createdAt: Date.now(),
      lastSessionAt: Date.now(),
      currentUnitId: 1,
      totalSessions: 0,
      totalTimeMinutes: 0,
      streakCount: 0,
      lastStreakDate: '',
    };

    const id = await db.profiles.add(newProfile as Profile);
    const created = { ...newProfile, id } as Profile;
    setProfiles((prev) => [...prev, created]);
    setNewName('');
    setShowCreate(false);
    setSelectedAvatar('bear');
  };

  const handleDeleteProfile = async (profileId: number) => {
    // Simple PIN check for deleting
    const pin = prompt('Enter parent PIN to delete this profile:');
    if (pin !== settings.parentPin) {
      alert('Incorrect PIN');
      return;
    }

    await db.profiles.delete(profileId);
    await db.masteryItems.where({ profileId }).delete();
    await db.sessionRecords.where({ profileId }).delete();
    setProfiles((prev) => prev.filter((p) => p.id !== profileId));
    setDeleteConfirm(null);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-surface-cream">
      {/* Logo / Title */}
      <motion.div
        className="text-center mb-10"
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-display-lg font-display text-ink-dark mb-2">
          PhonicsPath
        </h1>
        <p className="text-body-md text-ink-muted">Who is reading today?</p>
      </motion.div>

      {/* Profile Cards */}
      <div className="flex flex-wrap items-center justify-center gap-4 mb-8 max-w-lg">
        <AnimatePresence>
          {profiles.map((profile, index) => (
            <motion.div
              key={profile.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ delay: index * 0.1, type: 'spring', stiffness: 300 }}
              className="relative"
            >
              <motion.button
                className="flex flex-col items-center gap-3 p-6 bg-surface-warm rounded-card shadow-card w-36"
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.03, y: -4 }}
                onClick={() => handleSelectProfile(profile)}
              >
                <motion.span
                  className="text-5xl"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  {getAvatarEmoji(profile.avatar)}
                </motion.span>
                <span className="text-body-md font-display font-semibold text-ink-dark truncate max-w-full">
                  {profile.name}
                </span>
              </motion.button>

              {/* Delete button (subtle, top-right) */}
              <button
                className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white shadow-tile flex items-center justify-center opacity-50 hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteProfile(profile.id!);
                }}
                aria-label={`Delete ${profile.name}'s profile`}
              >
                <Trash2 size={14} className="text-ink-muted" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Add New Reader card */}
        {profiles.length < 4 && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: profiles.length * 0.1 + 0.2, type: 'spring' }}
            className="flex flex-col items-center justify-center gap-3 p-6 border-2 border-dashed border-ink-light rounded-card w-36 h-[152px] hover:border-accent-primary transition-colors"
            onClick={() => {
              playUI('tap');
              setShowCreate(true);
            }}
            whileTap={{ scale: 0.95 }}
          >
            <Plus size={32} className="text-ink-light" />
            <span className="text-sm text-ink-muted font-display">
              New Reader
            </span>
          </motion.button>
        )}
      </div>

      {/* Create Profile Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreate(false)}
          >
            <motion.div
              className="bg-surface-cream rounded-card p-8 max-w-sm w-full shadow-card"
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-display-md font-display text-ink-dark text-center mb-6">
                New Reader
              </h2>

              {/* Name input */}
              <input
                type="text"
                placeholder="What's your name?"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={12}
                className="w-full px-4 py-3 text-body-lg font-display text-center bg-surface-warm rounded-child border-2 border-transparent focus:border-accent-primary outline-none mb-6"
                autoFocus
              />

              {/* Avatar selection */}
              <p className="text-sm text-ink-muted text-center mb-3">Choose your animal friend:</p>
              <div className="grid grid-cols-4 gap-3 mb-6">
                {AVATARS.map((avatar) => (
                  <motion.button
                    key={avatar.id}
                    className={`text-3xl p-2 rounded-child transition-all ${
                      selectedAvatar === avatar.id
                        ? 'bg-accent-soft ring-2 ring-accent-primary scale-110'
                        : 'hover:bg-surface-warm'
                    }`}
                    onClick={() => {
                      playUI('tap');
                      setSelectedAvatar(avatar.id);
                    }}
                    whileTap={{ scale: 0.9 }}
                    aria-label={avatar.label}
                  >
                    {avatar.emoji}
                  </motion.button>
                ))}
              </div>

              {/* Action buttons */}
              <div className="flex gap-3">
                <button
                  className="btn-secondary flex-1"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn-primary flex-1"
                  onClick={handleCreateProfile}
                  disabled={!newName.trim()}
                >
                  Start!
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
