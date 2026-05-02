import React from 'react';
import { motion } from 'motion/react';
import { Trophy, RefreshCw, ChevronLeft, Target, AlertTriangle } from 'lucide-react';
import { MCQ, QuizResult } from '../types/quiz';
import { cn } from '../lib/utils';

interface QuizResultsProps {
  result: QuizResult;
  questions: MCQ[];
  onRestart: () => void;
  onGoBack: () => void;
}

export const QuizResults: React.FC<QuizResultsProps> = ({ result, questions, onRestart, onGoBack }) => {
  const percentage = Math.round((result.score / result.total) * 100);
  
  const getFeedback = () => {
    if (percentage >= 90) return { title: "Exam Ready!", color: "text-green-400", desc: "Outstanding performance! You have a strong grasp of the technical details." };
    if (percentage >= 70) return { title: "Great Job!", color: "text-indigo-400", desc: "You're doing well, but there's room for more precision." };
    if (percentage >= 40) return { title: "Keep Practicing", color: "text-orange-400", desc: "Focus on the concepts highlighted in your incorrect answers." };
    return { title: "Needs Revision", color: "text-red-400", desc: "We recommend reviewing the syllabus topics again before retrying." };
  };

  const feedback = getFeedback();

  // Find weak areas (categories where multiple answers were wrong)
  const weakAreas = questions.reduce((acc, q) => {
    const userAnswer = result.answers.find(a => a.mcqId === q.id);
    if (userAnswer && !userAnswer.isCorrect) {
      acc[q.category] = (acc[q.category] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const sortedWeakAreas = (Object.entries(weakAreas) as [string, number][])
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  return (
    <div className="w-full max-w-4xl mx-auto py-8">
      <div className="bg-white/5 backdrop-blur-xl rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden mb-8">
        <div className="p-12 text-center border-b border-white/5 flex flex-col items-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-24 h-24 bg-yellow-400/20 border border-yellow-400/30 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-yellow-400/10"
          >
            <Trophy className="w-12 h-12 text-yellow-400" />
          </motion.div>
          <h2 className="text-4xl font-bold text-slate-100 mb-2 font-sans tracking-tight">Quiz Complete!</h2>
          <div className="flex items-baseline gap-2 mb-6">
            <span className="text-6xl font-black text-indigo-400">{result.score}</span>
            <span className="text-2xl text-slate-500 font-medium">/ {result.total}</span>
          </div>
          
          <div className={cn("inline-flex flex-col items-center p-6 rounded-3xl bg-white/5 border border-white/10 w-full max-w-md backdrop-blur-md")}>
            <p className={cn("text-xl font-bold mb-1 uppercase tracking-tight", feedback.color)}>{feedback.title}</p>
            <p className="text-slate-400 text-sm leading-relaxed">{feedback.desc}</p>
          </div>
        </div>

        <div className="p-8 lg:p-12">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Score Breakdown */}
            <div>
              <h3 className="flex items-center gap-2 text-slate-400 font-bold mb-6 uppercase tracking-wider text-[10px]">
                <Target className="w-4 h-4 text-indigo-400" />
                Score Breakdown
              </h3>
              <div className="space-y-4">
                <div className="h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    className={cn(
                      "h-full transition-all duration-1000 ease-out",
                      percentage >= 70 ? "bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.4)]" : percentage >= 40 ? "bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.4)]" : "bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                    )}
                  />
                </div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                  <span className="text-slate-500">Overall Accuracy</span>
                  <span className="text-slate-200">{percentage}%</span>
                </div>
              </div>
            </div>

            {/* Weak Areas Detection */}
            {sortedWeakAreas.length > 0 && (
              <div>
                <h3 className="flex items-center gap-2 text-slate-400 font-bold mb-6 uppercase tracking-wider text-[10px]">
                  <AlertTriangle className="w-4 h-4 text-orange-400" />
                  Weak Areas Detected
                </h3>
                <div className="flex flex-wrap gap-2">
                  {sortedWeakAreas.map(([area, count]) => (
                    <div key={area} className="bg-orange-500/10 text-orange-400 text-[10px] font-bold px-4 py-2 rounded-xl border border-orange-500/20 uppercase tracking-wider">
                      {area} ({count} mistakes)
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white/5 border-t border-white/5 p-8 flex flex-col sm:flex-row gap-4 items-center justify-center">
          <button
            onClick={onRestart}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 px-10 rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-xl shadow-indigo-600/20"
          >
            <RefreshCw className="w-5 h-5" />
            Generate New MCQs
          </button>
          <button
            onClick={onGoBack}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 font-bold py-4 px-10 rounded-2xl transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
            Change Syllabus
          </button>
        </div>
      </div>
    </div>
  );
};
