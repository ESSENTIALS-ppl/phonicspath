/**
 * SessionCalendar.tsx — GitHub-style Calendar Heatmap
 *
 * Shows practice days in a contribution-graph format.
 * Color intensity reflects session duration that day.
 */

import { motion } from 'framer-motion';
import type { SessionRecord } from '@/db/database';

interface SessionCalendarProps {
  sessions: SessionRecord[];
  weeks?: number;
}

function getDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getIntensity(minutes: number): string {
  if (minutes === 0) return '#F5F5F4';
  if (minutes < 5) return '#BBF7D0';
  if (minutes < 10) return '#4ADE80';
  if (minutes < 15) return '#22C55E';
  return '#16A34A';
}

const DAY_LABELS = ['', 'M', '', 'W', '', 'F', ''];

export function SessionCalendar({ sessions, weeks = 12 }: SessionCalendarProps) {
  // Build a map of date → total minutes
  const dayMap = new Map<string, number>();
  sessions.forEach((s) => {
    const existing = dayMap.get(s.date) ?? 0;
    dayMap.set(s.date, existing + s.durationMinutes);
  });

  // Build grid: 7 rows × N weeks
  const today = new Date();
  const grid: { date: Date; key: string; minutes: number }[][] = [];

  const endDate = new Date(today);
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - weeks * 7 + 1);
  // Adjust to start on Sunday
  startDate.setDate(startDate.getDate() - startDate.getDay());

  let currentDate = new Date(startDate);
  let currentWeek: { date: Date; key: string; minutes: number }[] = [];

  while (currentDate <= endDate) {
    const key = getDayKey(currentDate);
    currentWeek.push({
      date: new Date(currentDate),
      key,
      minutes: dayMap.get(key) ?? 0,
    });

    if (currentWeek.length === 7) {
      grid.push(currentWeek);
      currentWeek = [];
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }
  if (currentWeek.length > 0) {
    grid.push(currentWeek);
  }

  const totalDays = sessions.length > 0
    ? new Set(sessions.map((s) => s.date)).size
    : 0;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700">Practice Calendar</h3>
        <span className="text-xs text-gray-400">{totalDays} days practiced</span>
      </div>

      <div className="flex gap-0.5 overflow-x-auto scrollbar-hide">
        {/* Day labels */}
        <div className="flex flex-col gap-0.5 mr-1">
          {DAY_LABELS.map((label, i) => (
            <div key={i} className="w-3 h-3 flex items-center justify-center">
              <span className="text-[8px] text-gray-400">{label}</span>
            </div>
          ))}
        </div>

        {/* Weeks */}
        {grid.map((week, weekIndex) => (
          <div key={weekIndex} className="flex flex-col gap-0.5">
            {week.map((day) => (
              <motion.div
                key={day.key}
                className="w-3 h-3 rounded-sm cursor-default"
                style={{ backgroundColor: getIntensity(day.minutes) }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: weekIndex * 0.02 }}
                title={`${day.key}: ${day.minutes}min`}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-1 mt-3">
        <span className="text-[10px] text-gray-400">Less</span>
        {[0, 3, 7, 12, 20].map((min) => (
          <div
            key={min}
            className="w-3 h-3 rounded-sm"
            style={{ backgroundColor: getIntensity(min) }}
          />
        ))}
        <span className="text-[10px] text-gray-400">More</span>
      </div>
    </div>
  );
}
