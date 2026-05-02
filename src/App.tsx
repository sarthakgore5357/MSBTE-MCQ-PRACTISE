/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Sparkles, 
  Settings, 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight,
  BrainCircuit, 
  GraduationCap,
  LayoutDashboard
} from 'lucide-react';
import { PDFUploader } from './components/PDFUploader';
import { QuizCard } from './components/QuizCard';
import { QuizResults } from './components/QuizResults';
import { generateMCQsFromSyllabus } from './lib/gemini';
import { MCQ, QuizResult } from './types/quiz';
import { cn } from './lib/utils';

type AppState = 'landing' | 'upload' | 'generating' | 'quiz' | 'results';

export default function App() {
  const [state, setState] = useState<AppState>('landing');
  const [syllabusText, setSyllabusText] = useState<string>('');
  const [questions, setQuestions] = useState<MCQ[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [isQuestionSubmitted, setIsQuestionSubmitted] = useState(false);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [questionCount, setQuestionCount] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);

  const startGeneration = async () => {
    if (!syllabusText) return;
    setIsLoading(true);
    setState('generating');
    
    try {
      const generatedMCQs = await generateMCQsFromSyllabus(syllabusText, questionCount, difficulty);
      setQuestions(generatedMCQs);
      setState('quiz');
    } catch (error) {
      console.error(error);
      alert("Failed to generate MCQs. Please try again.");
      setState('upload');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = (answer: string) => {
    if (isQuestionSubmitted) return;
    const currentQ = questions[currentQuestionIndex];
    setUserAnswers(prev => ({ ...prev, [currentQ.id]: answer }));
    setIsQuestionSubmitted(true);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setIsQuestionSubmitted(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    let score = 0;
    const answers = questions.map(q => {
      const selected = userAnswers[q.id];
      const isCorrect = selected === q.correctAnswer;
      if (isCorrect) score++;
      return { mcqId: q.id, selected, isCorrect };
    });

    setQuizResult({ score, total: questions.length, answers });
    setState('results');
  };

  const restartQuiz = () => {
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setIsQuestionSubmitted(false);
    startGeneration();
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/5 backdrop-blur-md border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => setState('landing')}>
            <div className="bg-indigo-600 p-2 rounded-xl transition-transform group-hover:rotate-12 shadow-lg shadow-indigo-600/20">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-tight uppercase">MSBTE <span className="text-indigo-400">AI-Mentor</span></h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] leading-none">Diploma Excellence Platform</p>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-400">
            <button className="hover:text-indigo-400 transition-colors flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" />
              Progress
            </button>
            <button className="hover:text-indigo-400 transition-colors flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Curriculum
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-1 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Engine Active</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {state === 'landing' && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center text-center max-w-3xl mx-auto py-12"
            >
              <div className="inline-flex items-center gap-2 bg-indigo-500/10 text-indigo-400 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest mb-8 border border-indigo-500/20">
                <Sparkles className="w-4 h-4" />
                Next-Gen MSBTE Exam Prep
              </div>
              <h1 className="text-5xl md:text-7xl font-black text-slate-100 mb-6 tracking-tight leading-[1.1]">
                Master Your Diploma <br />
                <span className="text-indigo-400">Syllabus with AI</span>
              </h1>
              <p className="text-slate-400 text-lg md:text-xl mb-10 leading-relaxed font-medium">
                Upload any MSBTE syllabus PDF. Our AI analyzes technical topics and generates high-fidelity MCQs with hints and explanations to make you exam-ready in minutes.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                <button 
                  onClick={() => setState('upload')}
                  className="group flex items-center justify-center gap-3 bg-indigo-600 border border-indigo-500 text-white font-bold py-5 px-10 rounded-[2rem] text-lg transition-all hover:bg-indigo-500 hover:scale-105 active:scale-95 shadow-2xl shadow-indigo-600/20"
                >
                  Start Practicing
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-slate-300 font-bold py-5 px-10 rounded-[2rem] text-lg hover:bg-white/10 transition-all backdrop-blur-md">
                  How it works
                </button>
              </div>

              <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                {[
                  { label: "AI Analysis", desc: "PDF syllabus mapping" },
                  { label: "MSBTE Level", desc: "Diploma standard" },
                  { label: "Concept Hints", desc: "Theory explanations" },
                  { label: "Smart Score", desc: "Weak area detection" }
                ].map((feature, i) => (
                  <div key={i} className="bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10 text-left">
                    <p className="font-bold text-slate-100 text-sm mb-1">{feature.label}</p>
                    <p className="text-slate-400 text-xs">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {state === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              <div className="text-center">
                <button 
                  onClick={() => setState('landing')}
                  className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-300 mb-6 font-medium text-sm transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back to home
                </button>
                <h2 className="text-3xl font-bold text-slate-100 tracking-tight">Step 1: Analyze Syllabus</h2>
              </div>

              <PDFUploader onTextExtracted={(text) => setSyllabusText(text)} />

              {syllabusText && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="max-w-xl mx-auto bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl"
                >
                  <div className="flex items-center gap-3 mb-8">
                    <div className="bg-white/5 p-2 rounded-xl">
                      <Settings className="w-5 h-5 text-indigo-400" />
                    </div>
                    <h3 className="font-bold text-slate-100 uppercase tracking-widest text-xs">Generation Settings</h3>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Target Difficulty</label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['easy', 'medium', 'hard'] as const).map(d => (
                          <button
                            key={d}
                            onClick={() => setDifficulty(d)}
                            className={cn(
                              "py-3 rounded-xl border text-sm font-bold capitalize transition-all",
                              difficulty === d 
                                ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20" 
                                : "bg-white/5 border-white/10 text-slate-400 hover:border-white/20 hover:bg-white/10"
                            )}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Question Count</label>
                      <div className="flex items-center gap-4">
                        <input 
                          type="range" 
                          min="5" 
                          max="20" 
                          step="5"
                          value={questionCount}
                          onChange={(e) => setQuestionCount(Number(e.target.value))}
                          className="flex-1 accent-indigo-500"
                        />
                        <span className="bg-white/5 px-4 py-2 rounded-xl font-mono font-bold text-indigo-400 border border-white/5">
                          {questionCount}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={startGeneration}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-5 rounded-[1.5rem] transition-all flex items-center justify-center gap-3 hover:scale-105 active:scale-95 shadow-xl shadow-indigo-600/20"
                    >
                      <Sparkles className="w-5 h-5" />
                      Generate Practice Set
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {state === 'generating' && (
            <motion.div
              key="generating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center min-h-[50vh] text-center"
            >
              <div className="relative mb-8 text-indigo-400">
                <motion.div 
                  className="w-24 h-24 border-4 border-white/5 rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
                <motion.div 
                  className="absolute inset-0 w-24 h-24 border-4 border-t-indigo-500 rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                />
                <BrainCircuit className="absolute inset-0 m-auto w-10 h-10 text-indigo-400" />
              </div>
              <h2 className="text-3xl font-bold text-slate-100 mb-2">Crafting Custom MCQs</h2>
              <p className="text-slate-400 max-w-sm font-medium">
                Gemini is analyzing technical concepts and building scenario-based questions according to MSBTE standards...
              </p>
            </motion.div>
          )}

          {state === 'quiz' && questions.length > 0 && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto space-y-8"
            >
              <QuizCard 
                question={questions[currentQuestionIndex]}
                index={currentQuestionIndex}
                total={questions.length}
                selectedAnswer={userAnswers[questions[currentQuestionIndex].id] || null}
                onAnswer={handleAnswer}
                isSubmitted={isQuestionSubmitted}
              />

              <div className="flex justify-end">
                {isQuestionSubmitted && (
                  <button
                    onClick={nextQuestion}
                    className="flex items-center gap-2 bg-white text-slate-900 font-bold py-4 px-8 rounded-2xl hover:bg-slate-200 transition-all shadow-xl active:scale-95"
                  >
                    {currentQuestionIndex === questions.length - 1 ? "Finish Quiz" : "Next Question"}
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {state === 'results' && quizResult && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <QuizResults 
                result={quizResult} 
                questions={questions}
                onRestart={restartQuiz}
                onGoBack={() => setState('upload')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Background Mesh Gradients */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[120px]" />
      </div>
    </div>
  );
}
