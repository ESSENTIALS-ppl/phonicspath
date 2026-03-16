/**
 * PracticeTonight.tsx — Practice Recommendations Card
 *
 * Shows the top 3 weakest phonemes/words with their mastery
 * scores and a guide the parent can follow offline.
 */

import { AlertTriangle, BookOpen } from 'lucide-react';

interface PracticeItem {
  value: string;
  type: 'phoneme' | 'word';
  score: number;
  unitId: number;
}

interface PracticeTonightProps {
  items: PracticeItem[];
  childName: string;
}

function getScoreColor(score: number): string {
  if (score >= 80) return '#4CAF50';
  if (score >= 60) return '#FFB74D';
  return '#EF5350';
}

export function PracticeTonight({ items, childName }: PracticeTonightProps) {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <BookOpen size={16} />
          Practice Tonight
        </h3>
        <p className="text-sm text-gray-400 text-center py-4">
          No weak areas found. {childName} is doing great!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
        <BookOpen size={16} />
        Practice Tonight
      </h3>
      <p className="text-xs text-gray-400 mb-4">
        These items need extra practice with {childName}
      </p>

      <div className="space-y-3">
        {items.map((item, i) => (
          <div
            key={`${item.value}-${i}`}
            className="flex items-center gap-3 p-3 rounded-xl bg-gray-50"
          >
            {/* Rank */}
            <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
              <span className="text-xs font-bold text-gray-500">{i + 1}</span>
            </div>

            {/* Item */}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-gray-800 text-lg">
                  {item.value}
                </span>
                <span className="text-xs px-1.5 py-0.5 bg-gray-200 rounded text-gray-500">
                  {item.type}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                {item.type === 'phoneme'
                  ? `Say the sound "${item.value}" and have ${childName} repeat it 3 times`
                  : `Point to the word "${item.value}" and sound it out letter by letter`}
              </p>
            </div>

            {/* Score */}
            <div className="text-right">
              <span
                className="text-sm font-bold"
                style={{ color: getScoreColor(item.score) }}
              >
                {item.score}%
              </span>
              {item.score < 60 && (
                <div className="flex items-center gap-1 mt-0.5">
                  <AlertTriangle size={10} className="text-red-400" />
                  <span className="text-[10px] text-red-400">Needs work</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Offline guide */}
      <div className="mt-4 p-3 bg-blue-50 rounded-xl">
        <p className="text-xs text-blue-700 leading-relaxed">
          <strong>Parent tip:</strong> Practice these items at bedtime or during
          car rides. Say the sound clearly, have {childName} repeat it, then
          use it in a simple word. 2-3 minutes of focused practice makes a big difference.
        </p>
      </div>
    </div>
  );
}
