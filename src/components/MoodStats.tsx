import React from 'react';
import { MoodEntry } from '../lib/supabase';
import { cn } from '../lib/utils';

interface MoodStatsProps {
  entries: MoodEntry[];
}

export function MoodStats({ entries }: MoodStatsProps) {
  const total = entries.length;
  if (total === 0) return null;

  const avgMood = entries.reduce((acc, curr) => acc + curr.mood_level, 0) / total;
  
  const moodCounts = entries.reduce((acc, curr) => {
    acc[curr.mood_level] = (acc[curr.mood_level] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
  const mostFrequentEmoji = topMood ? {
    1: '😠', 2: '😔', 3: '😐', 4: '😊', 5: '🥰'
  }[Number(topMood[0])] : '✨';

  return (
    <div className="grid grid-cols-2 gap-4 lg:gap-6 mb-8">
      <div className="bg-white rounded-[24px] p-6 lg:p-7 ios-card-shadow border border-ios-border space-y-2">
        <p className="text-[10px] font-bold text-ios-secondary uppercase tracking-widest">总体平均值</p>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-ios-label">{avgMood.toFixed(1)}</span>
          <span className="text-[13px] font-medium text-ios-secondary">/ 5.0</span>
        </div>
      </div>
      <div className="bg-white rounded-[24px] p-6 lg:p-7 ios-card-shadow border border-ios-border space-y-2">
        <p className="text-[10px] font-bold text-ios-secondary uppercase tracking-widest">最常出现</p>
        <div className="flex items-center gap-3">
          <span className="text-4xl">{mostFrequentEmoji}</span>
          <div>
            <span className="text-xs font-bold text-ios-label block">{topMood ? `${topMood[1]} 次记录` : '-'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
