import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle, Lightbulb, ChevronRight, Info } from 'lucide-react';
import { MCQ } from '../types/quiz';
import { cn } from '../lib/utils';

interface QuizCardProps {
  question: MCQ;
  index: number;
  total: number;
  onAnswer: (answer: string) => void;
  selectedAnswer: string | null;
  isSubmitted: boolean;
}

export const QuizCard: React.FC<QuizCardProps> = ({ 
  question, 
  index, 
  total, 
  onAnswer, 
  selectedAnswer,
  isSubmitted 
}) => {
  const [showHint, setShowHint] = useState(false);

  const getOptionStyle = (key: string) => {
    if (!isSubmitted) {
      return selectedAnswer === key 
        ? "border-indigo-500 bg-indigo-500/20 text-indigo-200 font-medium ring-2 ring-indigo-500/50"
        : "border-white/10 hover:border-white/20 hover:bg-white/10 text-slate-300";
    }

    if (key === question.correctAnswer) {
      return "border-green-500 bg-green-500/20 text-green-200 font-bold ring-2 ring-green-500/50";
    }

    if (selectedAnswer === key) {
      return "border-red-500 bg-red-500/20 text-red-200 font-medium ring-2 ring-red-500/50";
    }

    return "border-white/5 opacity-50 text-slate-500";
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full bg-white/5 backdrop-blur-xl rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden"
    >
      <div className="bg-white/5 border-b border-white/10 px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="bg-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-lg uppercase tracking-widest shadow-lg shadow-indigo-600/20">
            {question.difficulty}
          </span>
          <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Topic: {question.category}</span>
        </div>
        <span className="text-slate-500 font-mono text-xs font-bold bg-white/5 px-3 py-1 rounded-lg border border-white/5">
          {index + 1} / {total}
        </span>
      </div>

      <div className="p-8 lg:p-10">
        <h2 className="text-2xl font-medium text-slate-100 mb-10 leading-relaxed font-sans tracking-tight">
          {question.question}
        </h2>

        <div className="grid gap-4 mb-10">
          {Object.entries(question.options).map(([key, value]) => (
            <button
              key={key}
              disabled={isSubmitted}
              onClick={() => onAnswer(key)}
              className={cn(
                "flex items-center gap-4 p-5 rounded-2xl border text-left transition-all group relative duration-300",
                getOptionStyle(key)
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-colors",
                selectedAnswer === key ? "bg-indigo-500 text-white" : "bg-white/5 text-slate-400 group-hover:bg-indigo-500 group-hover:text-white"
              )}>
                {key}
              </div>
              <span className="flex-1 text-base">{value}</span>
              
              {isSubmitted && key === question.correctAnswer && (
                <CheckCircle2 className="w-6 h-6 text-green-400 ml-auto flex-shrink-0 animate-in zoom-in duration-300" />
              )}
              {isSubmitted && selectedAnswer === key && key !== question.correctAnswer && (
                <XCircle className="w-6 h-6 text-red-400 ml-auto flex-shrink-0 animate-in zoom-in duration-300" />
              )}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <button
            onClick={() => setShowHint(!showHint)}
            className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-widest hover:text-indigo-300 transition-colors"
          >
            <Lightbulb className="w-4 h-4" />
            {showHint ? "Hide Practice Hint" : "Analyze Concept Hint"}
          </button>
          
          <AnimatePresence>
            {showHint && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-indigo-500/10 border-l-4 border-indigo-500 p-6 rounded-r-2xl text-slate-300 text-sm leading-relaxed">
                  <p className="font-bold text-indigo-400 uppercase text-[10px] tracking-[0.2em] mb-2 flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Concept Refresh
                  </p>
                  {question.hint}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {isSubmitted && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/5 border border-white/10 rounded-2xl p-6 text-slate-300 mt-6 backdrop-blur-md"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-400 mb-3">AI Explanation</p>
              <p className="text-sm leading-relaxed italic border-l-2 border-indigo-500/50 pl-4">{question.explanation}</p>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
