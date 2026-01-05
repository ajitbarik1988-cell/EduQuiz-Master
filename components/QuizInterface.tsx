
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QuizSession, Question, QuestionPattern } from '../types';
import confetti from 'canvas-confetti';

interface Props {
  session: QuizSession;
  onFinish: (session: QuizSession) => void;
  onCancel: () => void;
}

const QuizInterface: React.FC<Props> = ({ session, onFinish, onCancel }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [userAnswer, setUserAnswer] = useState('');
  const [showExplanation, setShowExplanation] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [currentSession, setCurrentSession] = useState<QuizSession>(session);
  const [isWrong, setIsWrong] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<any>(null);

  const currentQuestion = currentSession.questions[currentIndex];
  const isCorrect = userAnswer.toLowerCase().trim() === (currentQuestion.correctAnswer as string).toLowerCase().trim();

  const playSound = (frequency: number, type: OscillatorType, duration: number) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio playback failed", e);
    }
  };

  const playSuccessSound = () => {
    // Replaced beep with a "Yeah!" voice using browser Speech Synthesis
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance("Yeah!");
      utterance.rate = 1.2;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    } else {
      // Fallback to beep if speech synthesis is not supported
      playSound(523.25, 'sine', 0.5); // C5
      setTimeout(() => playSound(659.25, 'sine', 0.5), 100); // E5
    }
  };

  const playErrorSound = () => {
    playSound(150, 'sawtooth', 0.3);
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setUserAnswer(transcript);
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  useEffect(() => {
    if (completed) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleNext();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [currentIndex, completed]);

  const handleNext = useCallback(() => {
    const isLast = currentIndex === currentSession.questions.length - 1;
    if (isLast) {
      setCompleted(true);
      onFinish({ ...currentSession, endTime: Date.now() });
    } else {
      setCurrentIndex(prev => prev + 1);
      setTimeLeft(60);
      setUserAnswer('');
      setShowExplanation(false);
      setIsWrong(false);
    }
  }, [currentIndex, currentSession, onFinish]);

  const skipQuestion = () => {
    const updatedAnswers = { ...currentSession.answers, [currentQuestion.id]: 'SKIPPED' };
    const updatedSession = { ...currentSession, answers: updatedAnswers };
    setCurrentSession(updatedSession);
    handleNext();
  };

  const skipPattern = () => {
    const currentPattern = currentQuestion.pattern;
    const updatedAnswers = { ...currentSession.answers };
    
    let nextIdx = currentIndex;
    while (nextIdx < currentSession.questions.length && currentSession.questions[nextIdx].pattern === currentPattern) {
      updatedAnswers[currentSession.questions[nextIdx].id] = 'PATTERN_SKIPPED';
      nextIdx++;
    }

    const updatedSession = { ...currentSession, answers: updatedAnswers };
    setCurrentSession(updatedSession);

    if (nextIdx >= currentSession.questions.length) {
      setCompleted(true);
      onFinish({ ...updatedSession, endTime: Date.now() });
    } else {
      setCurrentIndex(nextIdx);
      setTimeLeft(60);
      setUserAnswer('');
      setShowExplanation(false);
      setIsWrong(false);
    }
  };

  const submitAnswer = () => {
    const isCorrectAnswer = userAnswer.toLowerCase().trim() === (currentQuestion.correctAnswer as string).toLowerCase().trim();
    
    if (isCorrectAnswer) {
      playSuccessSound();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#667eea', '#764ba2', '#4facfe']
      });
    } else {
      playErrorSound();
      setIsWrong(true);
      setTimeout(() => setIsWrong(false), 500);
    }

    const updatedSession = {
      ...currentSession,
      score: isCorrectAnswer ? currentSession.score + 1 : currentSession.score,
      answers: { ...currentSession.answers, [currentQuestion.id]: userAnswer }
    };
    
    setCurrentSession(updatedSession);
    setShowExplanation(true);
  };

  const getPatternTheme = (pattern: QuestionPattern) => {
    switch (pattern) {
      case QuestionPattern.MCQ: return 'bg-purple-600';
      case QuestionPattern.TRUE_FALSE: return 'bg-emerald-600';
      case QuestionPattern.FILL_BLANKS: return 'bg-blue-600';
      case QuestionPattern.ONE_WORD: return 'bg-amber-500';
      case QuestionPattern.NAME_2: return 'bg-rose-500';
      case QuestionPattern.DIFFERENTIATE: return 'bg-orange-600';
      default: return 'bg-indigo-600';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 relative pb-48">
      <div className={`fixed inset-0 pointer-events-none transition-opacity duration-500 opacity-20 ${showExplanation ? (isCorrect ? 'bg-emerald-400' : 'bg-rose-400') : 'bg-transparent'}`} />

      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass p-4 md:p-6 rounded-[2.5rem] flex items-center justify-between sticky top-4 z-20 mx-2"
      >
        <div className="flex items-center gap-4">
          <div className="relative">
             <motion.div 
               animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
               transition={{ repeat: Infinity, duration: 2.5 }}
               className="absolute inset-0 hero-gradient rounded-2xl blur-lg"
             />
             <div className="relative w-12 h-12 hero-gradient rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-lg">
               {currentSession.topic[0]}
             </div>
          </div>
          <div>
            <h3 className="font-black text-white tracking-tight leading-tight text-sm md:text-base">{currentSession.topic}</h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-black text-indigo-400 px-2 py-0.5 bg-indigo-500/10 rounded-lg">{currentIndex + 1} / {currentSession.questions.length}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="relative w-12 h-12 md:w-16 md:h-16 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full">
              <circle cx="50%" cy="50%" r="40%" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-white/5" />
              <motion.circle 
                cx="50%" 
                cy="50%" 
                r="40%" 
                stroke="currentColor" 
                strokeWidth="4" 
                fill="transparent" 
                className="text-accent-start circular-progress" 
                strokeDasharray="100 100"
                animate={{ strokeDashoffset: 100 - (timeLeft / 60) * 100 }}
                transition={{ duration: 1, ease: "linear" }}
                pathLength="100"
              />
            </svg>
            <span className="text-xs font-black text-white">{timeLeft}</span>
          </div>
          <div className="hidden sm:block text-right">
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-tighter">Score</p>
            <p className="font-black text-2xl text-white">{currentSession.score}</p>
          </div>
        </div>
      </motion.header>

      <AnimatePresence mode="wait">
        <motion.div 
          key={currentIndex}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.4, type: "spring", damping: 20 }}
          className={`glass rounded-[3.5rem] p-8 md:p-14 shadow-3xl min-h-[400px] md:min-h-[500px] flex flex-col relative overflow-hidden transition-transform mx-2 ${isWrong ? 'animate-shake' : ''}`}
        >
          <div className="relative z-10 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <motion.span 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`inline-block px-5 py-2.5 rounded-2xl text-[10px] font-black text-white uppercase tracking-[0.25em] shadow-xl ${getPatternTheme(currentQuestion.pattern)}`}
            >
              {currentQuestion.pattern.replace('_', ' ')}
            </motion.span>
            
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.1)' }}
                whileTap={{ scale: 0.95 }}
                onClick={skipPattern}
                className="px-4 py-2 bg-white/5 text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10 transition-all"
              >
                Skip Pattern ⏩
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.1)' }}
                whileTap={{ scale: 0.95 }}
                onClick={skipQuestion}
                className="px-4 py-2 bg-white/5 text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10 transition-all"
              >
                Skip Question ⏭️
              </motion.button>
            </div>
          </div>
          
          <div className="relative z-10 mb-8 flex-grow">
            <h2 className="text-2xl md:text-4xl font-black leading-tight text-white tracking-tight">{currentQuestion.text}</h2>
            
            <div className="mt-8 md:mt-12 space-y-5">
              {currentQuestion.pattern === QuestionPattern.MCQ ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                  {currentQuestion.options?.map((opt, i) => (
                    <motion.button
                      key={opt}
                      disabled={showExplanation}
                      whileHover={!showExplanation ? { scale: 1.02, x: 10 } : {}}
                      whileTap={!showExplanation ? { scale: 0.98 } : {}}
                      onClick={() => setUserAnswer(opt)}
                      className={`group w-full p-5 md:p-8 rounded-[2rem] border-2 text-left transition-all ${userAnswer === opt ? 'border-indigo-500 bg-indigo-500/10 shadow-2xl' : 'border-white/5 hover:border-white/20 bg-white/5'}`}
                    >
                      <div className="flex items-center gap-5">
                        <span className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black transition-colors ${userAnswer === opt ? 'bg-indigo-500 text-white' : 'bg-white/5 text-slate-500 group-hover:bg-white/10'}`}>
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span className={`font-bold text-sm md:text-lg ${userAnswer === opt ? 'text-white' : 'text-slate-400'}`}>{opt}</span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              ) : currentQuestion.pattern === QuestionPattern.TRUE_FALSE ? (
                <div className="flex gap-6 h-32 md:h-48">
                  {['True', 'False'].map((opt) => (
                    <motion.button
                      key={opt}
                      disabled={showExplanation}
                      whileHover={!showExplanation ? { scale: 1.05 } : {}}
                      whileTap={!showExplanation ? { scale: 0.95 } : {}}
                      onClick={() => setUserAnswer(opt)}
                      className={`flex-1 rounded-[2.5rem] border-2 flex flex-col items-center justify-center gap-3 transition-all shadow-2xl ${userAnswer === opt ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/5 bg-white/5'}`}
                    >
                      <span className="text-3xl md:text-5xl">{opt === 'True' ? '✅' : '❌'}</span>
                      <span className={`font-black text-sm md:text-2xl uppercase tracking-tighter ${userAnswer === opt ? 'text-white' : 'text-slate-500'}`}>{opt}</span>
                    </motion.button>
                  ))}
                </div>
              ) : (
                <motion.div className="relative group">
                  <div className="relative flex items-center">
                    <input 
                      autoFocus
                      disabled={showExplanation}
                      value={userAnswer}
                      onChange={e => setUserAnswer(e.target.value)}
                      className="w-full bg-black/20 p-6 md:p-10 pr-20 md:pr-32 text-xl md:text-3xl font-bold rounded-[2rem] md:rounded-[2.5rem] border-2 border-white/5 focus:border-indigo-500 outline-none transition-all text-white placeholder:text-slate-700 shadow-inner"
                      placeholder="Type or speak response..."
                      onKeyPress={(e) => e.key === 'Enter' && !showExplanation && userAnswer && submitAnswer()}
                    />
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={toggleListening}
                      disabled={showExplanation}
                      className={`absolute right-4 md:right-8 p-3 md:p-5 rounded-2xl transition-all shadow-2xl ${isListening ? 'secondary-gradient text-white animate-pulse' : 'bg-white/5 text-slate-500 hover:text-indigo-400 border border-white/10'}`}
                    >
                      {isListening ? (
                        <svg className="w-6 h-6 md:w-8 md:h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
                      ) : (
                        <svg className="w-6 h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/></svg>
                      )}
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          <AnimatePresence>
            {showExplanation && (
              <motion.div 
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`mt-10 p-8 md:p-12 rounded-[3rem] text-white shadow-3xl relative overflow-hidden transition-colors duration-500 ${isCorrect ? 'bg-gradient-to-br from-emerald-600/90 to-teal-800/90' : 'bg-gradient-to-br from-rose-600/90 to-pink-800/90'}`}
              >
                <div className="absolute -right-12 -top-12 text-white/10 text-[12rem] select-none rotate-12">
                   {isCorrect ? '🌟' : '💡'}
                </div>
                
                <div className="relative z-10 flex flex-col gap-8">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-[1.5rem] flex items-center justify-center text-3xl shadow-2xl bg-white/20 backdrop-blur-md border border-white/30">
                        {isCorrect ? '🎯' : '🧐'}
                      </div>
                      <div>
                        <p className="font-black text-[10px] md:text-xs uppercase tracking-[0.4em] text-white/60 mb-1">Expert Insight</p>
                        <h4 className="font-black text-2xl md:text-3xl tracking-tight leading-none">
                          {isCorrect ? 'Stellar Accuracy!' : 'Knowledge Boost'}
                        </h4>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/10 backdrop-blur-md rounded-[2rem] p-8 border border-white/20">
                    <p className="text-white text-base md:text-xl leading-relaxed font-medium mb-8">
                      {currentQuestion.explanation}
                    </p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="flex items-center gap-4 p-5 bg-white/5 rounded-[1.5rem] border border-white/10">
                        <span className="text-3xl">🧠</span>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-white/50">Core Topic</p>
                          <p className="text-sm font-bold text-white/90">Deep Learning</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 p-5 bg-white/5 rounded-[1.5rem] border border-white/10">
                        <span className="text-3xl">⚡</span>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-white/50">Takeaway</p>
                          <p className="text-sm font-bold text-white/90">Master Recalled</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 p-6 bg-white rounded-[2rem] shadow-2xl">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl shadow-inner">
                       🔑
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">Verified Answer</p>
                      <p className={`font-black text-xl md:text-3xl ${isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {currentQuestion.correctAnswer}
                      </p>
                    </div>
                    {isCorrect && (
                      <div className="ml-auto text-emerald-600 font-black text-xs px-4 py-2 bg-emerald-50 rounded-full border border-emerald-100">
                        100% Match
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed bottom-8 left-0 right-0 px-6 z-40 pointer-events-none"
      >
        <div className="max-w-2xl mx-auto flex gap-4 pointer-events-auto glass p-4 rounded-[2.5rem] border border-white/10">
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onCancel}
            className="p-5 rounded-2xl bg-white/5 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 border border-white/10 transition-all"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
          </motion.button>

          {!showExplanation ? (
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={submitAnswer}
              disabled={!userAnswer}
              className="flex-grow hero-gradient text-white py-5 rounded-[1.8rem] font-black text-lg hover:shadow-indigo-500/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-2xl"
            >
              Verify Response 🎯
            </motion.button>
          ) : (
            <motion.button
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleNext}
              className="flex-grow accent-gradient text-white py-5 rounded-[1.8rem] font-black text-lg hover:shadow-cyan-500/20 transition-all shadow-2xl"
            >
              {currentIndex === currentSession.questions.length - 1 ? 'Unlock Results 🔓' : 'Next Challenge 🚀'}
            </motion.button>
          )}
        </div>
      </motion.div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
        .circular-progress {
          transform: rotate(-90deg);
          transform-origin: 50% 50%;
        }
      `}</style>
    </div>
  );
};

export default QuizInterface;
