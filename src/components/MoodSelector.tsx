import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Smile, Meh, Frown, Angry, Heart, Plus, X } from 'lucide-react';
import { cn } from '../lib/utils';

const MOODS = [
  { level: 1, emoji: '😠', label: '生气', color: 'hover:border-red-400 active:bg-red-50', activeColor: 'border-red-500 bg-red-50 text-red-600', icon: Angry },
  { level: 2, emoji: '😔', label: '低落', color: 'hover:border-blue-400 active:bg-blue-50', activeColor: 'border-blue-500 bg-blue-50 text-blue-600', icon: Frown },
  { level: 3, emoji: '😐', label: '平淡', color: 'hover:border-gray-400 active:bg-gray-50', activeColor: 'border-gray-600 bg-gray-50 text-gray-800', icon: Meh },
  { level: 4, emoji: '😊', label: '开心', color: 'hover:border-green-400 active:bg-green-50', activeColor: 'border-green-500 bg-green-50 text-green-600', icon: Smile },
  { level: 5, emoji: '🥰', label: '幸福', color: 'hover:border-pink-400 active:bg-pink-50', activeColor: 'border-pink-500 bg-pink-50 text-pink-600', icon: Heart },
];

interface MoodSelectorProps {
  onSave: (mood: number, note: string) => Promise<void>;
  isLoading: boolean;
}

export function MoodSelector({ onSave, isLoading }: MoodSelectorProps) {
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [note, setNote] = useState('');

  const handleSubmit = async () => {
    if (selectedLevel === null) return;
    await onSave(selectedLevel, note);
    setSelectedLevel(null);
    setNote('');
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="ios-card-shadow bg-white rounded-[24px] p-6 lg:p-10 border border-ios-border space-y-8">
        <div>
          <p className="text-[15px] font-semibold text-ios-secondary mb-6">今天的心情如何？</p>
          <div className="grid grid-cols-5 gap-3 lg:gap-4">
            {MOODS.map((mood) => (
              <button
                key={mood.level}
                onClick={() => setSelectedLevel(mood.level)}
                className={cn(
                  "flex flex-col items-center justify-center gap-2 h-24 lg:h-32 rounded-2xl border-2 border-ios-border transition-all duration-200 active:scale-[0.96]",
                  selectedLevel === mood.level 
                    ? cn(mood.activeColor, "shadow-sm border-current")
                    : mood.color
                )}
              >
                <span className="text-3xl lg:text-4xl">{mood.emoji}</span>
                <span className="text-[11px] font-bold uppercase tracking-wider">{mood.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="在这里写下你的想法..."
            className="w-full min-h-[160px] p-5 bg-[#FAFAFA] border border-ios-border rounded-2xl text-[16px] leading-relaxed placeholder:text-ios-secondary focus:outline-none focus:border-ios-accent transition-colors resize-none"
          />
          
          <button
            onClick={handleSubmit}
            disabled={isLoading || selectedLevel === null}
            className="w-full py-5 bg-ios-accent hover:bg-[#0071EB] disabled:bg-gray-200 disabled:text-gray-400 text-white rounded-2xl font-semibold text-[17px] shadow-lg shadow-ios-accent/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <span>保存记录</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
