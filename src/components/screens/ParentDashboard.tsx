/**
 * ParentDashboard.tsx — PIN-Gated Parent Dashboard
 *
 * Activated by tapping subtle gear icon.
 * 4-digit PIN entry before showing data.
 *
 * Clean adult UI with:
 * - Overview cards (streak, sessions, time, sounds/words mastered)
 * - Mastery chart (horizontal bars per phoneme)
 * - Session calendar heatmap
 * - "Practice These Tonight" card
 * - Settings panel
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Flame,
  Clock,
  BookOpen,
  Volume2,
  VolumeX,
  Vibrate,
  Type,
  Minimize2,
  Sun,
  Timer,
} from 'lucide-react';
import { useAppStore, type AppSettings } from '@/stores/useAppStore';
import { useAudioStore } from '@/stores/useAudioStore';
import { getProfileMastery, getSessionHistory, type MasteryItem, type SessionRecord } from '@/db/database';
import { getTotalMasteredCount, getWeakestItems } from '@/engine/masteryGate';
import { calculateMasteryStats } from '@/engine/spacedRepetition';
import { MasteryChart } from '@/components/parent/MasteryChart';
import { SessionCalendar } from '@/components/parent/SessionCalendar';
import { PracticeTonight } from '@/components/parent/PracticeTonight';

type DashboardTab = 'overview' | 'settings';

export function ParentDashboard() {
  const { currentProfile, setScreen, settings, updateSettings, isParentMode, enterParentMode, exitParentMode } = useAppStore();
  const audioStore = useAudioStore();

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');

  // Data
  const [masteryItems, setMasteryItems] = useState<MasteryItem[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [masteredCounts, setMasteredCounts] = useState({ sounds: 0, words: 0 });
  const [weakItems, setWeakItems] = useState<{ value: string; type: 'phoneme' | 'word'; score: number; unitId: number }[]>([]);
  const [stats, setStats] = useState<ReturnType<typeof calculateMasteryStats> | null>(null);

  useEffect(() => {
    if (!authenticated || !currentProfile?.id) return;

    const load = async () => {
      const items = await getProfileMastery(currentProfile.id!);
      const sessionHistory = await getSessionHistory(currentProfile.id!);
      const mastered = await getTotalMasteredCount(currentProfile.id!);
      const weak = await getWeakestItems(currentProfile.id!, 3);
      const masteryStats = calculateMasteryStats(items);

      setMasteryItems(items);
      setSessions(sessionHistory);
      setMasteredCounts(mastered);
      setWeakItems(weak);
      setStats(masteryStats);
    };
    load();
  }, [authenticated, currentProfile?.id]);

  const handlePinDigit = (digit: string) => {
    if (pinInput.length >= 4) return;
    const newPin = pinInput + digit;
    setPinInput(newPin);
    setPinError(false);

    if (newPin.length === 4) {
      if (newPin === settings.parentPin) {
        setAuthenticated(true);
        enterParentMode();
      } else {
        setPinError(true);
        setTimeout(() => {
          setPinInput('');
          setPinError(false);
        }, 1000);
      }
    }
  };

  const handlePinDelete = () => {
    setPinInput((prev) => prev.slice(0, -1));
    setPinError(false);
  };

  const handleBack = () => {
    setAuthenticated(false);
    exitParentMode();
    setPinInput('');
    setScreen('phonics-town');
  };

  const handleSettingToggle = (key: keyof AppSettings, value: any) => {
    updateSettings({ [key]: value });
  };

  // PIN Entry Screen
  if (!authenticated) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-gray-50 p-8">
        <h2 className="text-lg font-semibold text-gray-700 mb-2">Parent Dashboard</h2>
        <p className="text-sm text-gray-400 mb-8">Enter your 4-digit PIN</p>

        {/* PIN dots */}
        <div className="flex gap-3 mb-8">
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className={`w-4 h-4 rounded-full ${
                pinError
                  ? 'bg-red-400'
                  : i < pinInput.length
                  ? 'bg-gray-800'
                  : 'bg-gray-200'
              }`}
              animate={pinError ? { x: [-5, 5, -5, 5, 0] } : {}}
              transition={{ duration: 0.3 }}
            />
          ))}
        </div>

        {/* Number pad */}
        <div className="grid grid-cols-3 gap-3 max-w-[240px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '←'].map(
            (key) =>
              key === '' ? (
                <div key="empty" />
              ) : (
                <button
                  key={key}
                  className="w-16 h-16 rounded-2xl bg-white shadow-sm text-xl font-semibold text-gray-700 active:bg-gray-100 transition-colors"
                  onClick={() =>
                    key === '←' ? handlePinDelete() : handlePinDigit(key)
                  }
                >
                  {key}
                </button>
              )
          )}
        </div>

        <button
          className="mt-8 text-sm text-gray-400 hover:text-gray-600"
          onClick={() => setScreen('phonics-town')}
        >
          Cancel
        </button>
      </div>
    );
  }

  // Dashboard UI
  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 pt-4 pb-3 bg-white border-b border-gray-100">
        <button
          className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center"
          onClick={handleBack}
          aria-label="Back to child mode"
        >
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <div>
          <h1 className="text-base font-semibold text-gray-800">
            {currentProfile?.name}'s Progress
          </h1>
          <p className="text-xs text-gray-400">Parent Dashboard</p>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex border-b border-gray-100 bg-white px-6">
        {(['overview', 'settings'] as DashboardTab[]).map((tab) => (
          <button
            key={tab}
            className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors ${
              activeTab === tab
                ? 'text-gray-800 border-b-2 border-gray-800'
                : 'text-gray-400 hover:text-gray-600'
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' ? (
            <motion.div
              key="overview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {/* Overview cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white rounded-2xl p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <Flame size={16} className="text-orange-500" />
                    <span className="text-xs text-gray-400">Streak</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-800">
                    {currentProfile?.streakCount ?? 0}
                  </p>
                  <p className="text-xs text-gray-400">days</p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock size={16} className="text-blue-500" />
                    <span className="text-xs text-gray-400">Total Time</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-800">
                    {currentProfile?.totalTimeMinutes ?? 0}
                  </p>
                  <p className="text-xs text-gray-400">minutes</p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <Volume2 size={16} className="text-green-500" />
                    <span className="text-xs text-gray-400">Sounds</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-800">
                    {masteredCounts.sounds}
                  </p>
                  <p className="text-xs text-gray-400">mastered</p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen size={16} className="text-purple-500" />
                    <span className="text-xs text-gray-400">Words</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-800">
                    {masteredCounts.words}
                  </p>
                  <p className="text-xs text-gray-400">in memory</p>
                </div>
              </div>

              {/* Mastery chart */}
              <MasteryChart
                items={masteryItems.map((item) => ({
                  label: item.value,
                  score: item.score,
                  type: item.type,
                }))}
              />

              {/* Session calendar */}
              <SessionCalendar sessions={sessions} />

              {/* Practice tonight */}
              <PracticeTonight
                items={weakItems}
                childName={currentProfile?.name ?? 'your child'}
              />
            </motion.div>
          ) : (
            <motion.div
              key="settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {/* Audio settings */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-700 mb-4">Audio</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {audioStore.globalMuted ? (
                        <VolumeX size={16} className="text-gray-400" />
                      ) : (
                        <Volume2 size={16} className="text-gray-600" />
                      )}
                      <span className="text-sm text-gray-600">Master Volume</span>
                    </div>
                    <button
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        audioStore.globalMuted
                          ? 'bg-red-100 text-red-600'
                          : 'bg-green-100 text-green-600'
                      }`}
                      onClick={() => audioStore.toggleGlobalMute()}
                    >
                      {audioStore.globalMuted ? 'Muted' : 'On'}
                    </button>
                  </div>

                  {(['ambient', 'phoneme', 'ui', 'character'] as const).map((layer) => (
                    <div key={layer} className="flex items-center justify-between">
                      <span className="text-sm text-gray-500 capitalize">{layer}</span>
                      <button
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          audioStore.layers[layer].muted
                            ? 'bg-gray-100 text-gray-400'
                            : 'bg-blue-100 text-blue-600'
                        }`}
                        onClick={() => audioStore.toggleLayerMute(layer)}
                      >
                        {audioStore.layers[layer].muted ? 'Off' : 'On'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Display settings */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-700 mb-4">Display</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Type size={16} className="text-gray-600" />
                      <span className="text-sm text-gray-600">Font</span>
                    </div>
                    <div className="flex gap-2">
                      {(['lexend', 'dyslexic'] as const).map((font) => (
                        <button
                          key={font}
                          className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                            settings.fontMode === font
                              ? 'bg-blue-100 text-blue-600'
                              : 'bg-gray-100 text-gray-400'
                          }`}
                          onClick={() => handleSettingToggle('fontMode', font)}
                        >
                          {font}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Minimize2 size={16} className="text-gray-600" />
                      <span className="text-sm text-gray-600">Reduced Motion</span>
                    </div>
                    <button
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        settings.reducedMotion
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                      onClick={() => handleSettingToggle('reducedMotion', !settings.reducedMotion)}
                    >
                      {settings.reducedMotion ? 'On' : 'Off'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sun size={16} className="text-gray-600" />
                      <span className="text-sm text-gray-600">High Contrast</span>
                    </div>
                    <button
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        settings.highContrast
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                      onClick={() => handleSettingToggle('highContrast', !settings.highContrast)}
                    >
                      {settings.highContrast ? 'On' : 'Off'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Vibrate size={16} className="text-gray-600" />
                      <span className="text-sm text-gray-600">Haptic Feedback</span>
                    </div>
                    <button
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        settings.hapticEnabled
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                      onClick={() => handleSettingToggle('hapticEnabled', !settings.hapticEnabled)}
                    >
                      {settings.hapticEnabled ? 'On' : 'Off'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Timer size={16} className="text-gray-600" />
                      <span className="text-sm text-gray-600">Session Length</span>
                    </div>
                    <div className="flex gap-2">
                      {([10, 15, 20] as const).map((minutes) => (
                        <button
                          key={minutes}
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            settings.sessionLengthMinutes === minutes
                              ? 'bg-blue-100 text-blue-600'
                              : 'bg-gray-100 text-gray-400'
                          }`}
                          onClick={() => handleSettingToggle('sessionLengthMinutes', minutes)}
                        >
                          {minutes}m
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* PIN change */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-700 mb-4">Security</h3>
                <p className="text-xs text-gray-400 mb-2">
                  Current PIN: {settings.parentPin}
                </p>
                <button
                  className="px-4 py-2 text-sm bg-gray-100 rounded-xl text-gray-600 hover:bg-gray-200"
                  onClick={() => {
                    const newPin = prompt('Enter new 4-digit PIN:');
                    if (newPin && /^\d{4}$/.test(newPin)) {
                      handleSettingToggle('parentPin', newPin);
                    }
                  }}
                >
                  Change PIN
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Return to child mode */}
      <div className="px-6 py-3 bg-white border-t border-gray-100">
        <button
          className="w-full py-3 bg-gray-800 text-white rounded-xl text-sm font-medium hover:bg-gray-700 transition-colors"
          onClick={handleBack}
        >
          Return to Child Mode
        </button>
      </div>
    </div>
  );
}
