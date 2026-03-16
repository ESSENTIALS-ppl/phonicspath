/**
 * MasteryChart.tsx — Horizontal Bar Chart per Phoneme
 *
 * Clean adult UI showing mastery progress for each phoneme/word.
 * Color-coded: green ≥80%, amber 60-79%, red <60%.
 */

import { motion } from 'framer-motion';

interface MasteryChartItem {
  label: string;
  score: number;
  type: 'phoneme' | 'word';
}

interface MasteryChartProps {
  items: MasteryChartItem[];
  title?: string;
}

function getBarColor(score: number): string {
  if (score >= 80) return '#4CAF50';
  if (score >= 60) return '#FFB74D';
  return '#EF5350';
}

function getBarBgColor(score: number): string {
  if (score >= 80) return '#E8F5E9';
  if (score >= 60) return '#FFF8E1';
  return '#FFEBEE';
}

export function MasteryChart({ items, title = 'Mastery Progress' }: MasteryChartProps) {
  const sorted = [...items].sort((a, b) => a.score - b.score);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>

      {sorted.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-4">
          No items to display yet. Start a lesson to see progress.
        </p>
      ) : (
        <div className="space-y-3">
          {sorted.map((item, index) => (
            <div key={`${item.label}-${index}`} className="flex items-center gap-3">
              {/* Label */}
              <div className="w-12 text-right">
                <span className="text-sm font-mono font-bold text-gray-600">
                  {item.label}
                </span>
              </div>

              {/* Bar */}
              <div className="flex-1 relative h-6 rounded-full overflow-hidden" style={{ backgroundColor: getBarBgColor(item.score) }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: getBarColor(item.score) }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(item.score, 2)}%` }}
                  transition={{ duration: 0.8, delay: index * 0.05, ease: 'easeOut' }}
                />
              </div>

              {/* Score */}
              <div className="w-10 text-right">
                <span
                  className="text-sm font-semibold"
                  style={{ color: getBarColor(item.score) }}
                >
                  {item.score}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
