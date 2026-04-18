import React from 'react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { motion } from 'motion/react';
import { MoodEntry } from '../lib/supabase';
import { cn } from '../lib/utils';

const MOOD_MAP: Record<number, { emoji: string; label: string; dotColor: string }> = {
  1: { emoji: '😠', label: '生气', dotColor: 'bg-[#FF3B30]' },
  2: { emoji: '😔', label: '低落', dotColor: 'bg-[#007AFF]' },
  3: { emoji: '😐', label: '平淡', dotColor: 'bg-[#FFCC00]' },
  4: { emoji: '😊', label: '开心', dotColor: 'bg-[#34C759]' },
  5: { emoji: '🥰', label: '幸福', dotColor: 'bg-[#FF2D55]' },
};

interface MoodHistoryProps {
  entries: MoodEntry[];
}

export function MoodHistory({ entries }: MoodHistoryProps) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-ios-secondary space-y-4">
        <div className="p-6 bg-white rounded-full ios-card-shadow">
          <span className="text-4xl opacity-50">🍃</span>
        </div>
        <p className="text-sm font-medium">暂时还没有任何记录</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-[17px] font-bold text-ios-label px-1">最近记录</h3>
      <div className="space-y-3">
        {entries.map((entry, index) => {
          const mood = MOOD_MAP[entry.mood_level] || MOOD_MAP[3];
          return (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
              key={entry.id}
              className="bg-white rounded-[20px] p-5 ios-card-shadow border border-ios-border flex gap-4 items-start active:bg-gray-50 transition-colors cursor-pointer"
            >
              <div className={cn("shrink-0 w-3 h-3 rounded-full mt-1.5", mood.dotColor)} />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-1">
                  <h4 className="text-[15px] font-bold text-ios-label">
                    {format(new Date(entry.created_at), 'M月d日', { locale: zhCN })} · {mood.label}
                  </h4>
                  <span className="text-[10px] font-bold text-ios-secondary tracking-wider uppercase">
                    {format(new Date(entry.created_at), 'HH:mm')}
                  </span>
                </div>
                <p className="text-[14px] text-ios-secondary leading-relaxed">
                  {entry.note || "此刻无声胜有声"}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
