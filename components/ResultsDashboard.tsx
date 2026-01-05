
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { QuizSession, QuestionPattern } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import confetti from 'canvas-confetti';

interface Props {
  session: QuizSession;
  onDone: () => void;
}

const ResultsDashboard: React.FC<Props> = ({ session, onDone }) => {
  const percentage = Math.round((session.score / session.questions.length) * 100);
  
  useEffect(() => {
    const end = Date.now() + 3 * 1000;
    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe'];

    (function frame() {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  }, []);

  // Calculate actual pattern mastery from session data
  const patternsInQuiz = Array.from(new Set(session.questions.map(q => q.pattern)));
  
  const patternData = patternsInQuiz.map((p, idx) => {
    const patternQuestions = session.questions.filter(q => q.pattern === p);
    const patternCorrect = patternQuestions.filter(q => {
      const userAns = session.answers[q.id];
      return typeof userAns === 'string' && userAns.toLowerCase().trim() === (q.correctAnswer as string).toLowerCase().trim();
    }).length;
    
    const mastery = patternQuestions.length > 0 ? Math.round((patternCorrect / patternQuestions.length) * 100) : 0;

    return {
      // Fix: Cast p to string as TypeScript might infer it as unknown from Array.from(Set)
      name: (p as string).replace('_', ' '),
      score: mastery,
      color: [`#667eea`, `#764ba2`, `#f093fb`, `#f5576c`, `#4facfe`, `#00f2fe`, `#818cf8`][idx % 7]
    };
  });

  const getTimeTaken = () => {
    const diff = (session.endTime || Date.now()) - session.startTime;
    const mins = Math.floor(diff / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-12 max-w-4xl mx-auto pb-24 animate-in fade-in zoom-in-95 duration-1000">
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass p-12 md:p-20 rounded-[4rem] shadow-3xl text-center relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-3 hero-gradient" />
        
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="relative w-48 h-48 md:w-56 md:h-56 mx-auto mb-10 flex items-center justify-center"
        >
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
            className="absolute inset-0 border-8 border-dashed border-white/5 rounded-full"
          />
          <div className="relative w-40 h-40 md:w-48 md:h-48 glass rounded-full flex flex-col items-center justify-center border-4 border-white/10 shadow-3xl">
            <span className="text-5xl md:text-7xl font-black text-white">{percentage}%</span>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Accuracy</span>
          </div>
          <motion.div 
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute -bottom-2 -right-2 accent-gradient text-white p-3.5 rounded-3xl border-4 border-[#0d0f1a] shadow-2xl"
          >
             <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"/></svg>
          </motion.div>
        </motion.div>

        <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tighter text-white uppercase">Mission Accomplished!</h1>
        <p className="text-slate-400 text-xl font-bold mb-14 tracking-tight">You've conquered <span className="gradient-text font-black">"{session.topic}"</span></p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {[
            { label: 'Total Points', value: `+${session.score * 100}`, icon: '💎' },
            { label: 'Combat Time', value: getTimeTaken(), icon: '⏱️' },
            { label: 'Accuracy Rate', value: `${percentage}%`, icon: '🎯' }
          ].map(stat => (
            <div key={stat.label} className="p-10 bg-white/5 rounded-[3rem] border border-white/10 shadow-inner flex flex-col gap-2 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-125 transition-transform text-4xl">{stat.icon}</div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-1">{stat.label}</p>
              <p className="text-4xl font-black text-white tracking-tighter">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="h-96 mb-20 px-6">
           <h3 className="text-left font-black mb-10 text-slate-500 text-[10px] uppercase tracking-[0.4em]">Mastery Levels by Pattern</h3>
           <ResponsiveContainer width="100%" height="100%">
            <BarChart data={patternData} layout="vertical">
              <XAxis type="number" domain={[0, 100]} hide />
              <YAxis dataKey="name" type="category" width={140} tick={{fontSize: 10, fontWeight: 900, fill: '#64748b'}} axisLine={false} tickLine={false} />
              <Tooltip 
                cursor={{fill: 'rgba(255, 255, 255, 0.05)'}} 
                contentStyle={{ background: '#1e293b', borderRadius: '1.5rem', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}
              />
              <Bar dataKey="score" radius={[0, 20, 20, 0]} barSize={28}>
                {patternData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
           </ResponsiveContainer>
        </div>

        <div className="flex flex-col sm:flex-row gap-6">
          <motion.button 
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={onDone}
            className="flex-1 bg-white text-slate-900 py-7 rounded-[2.5rem] font-black text-xl hover:shadow-2xl transition-all"
          >
            Return to Base
          </motion.button>
          <motion.button 
            whileHover={{ scale: 1.02, y: -5 }}
            className="px-14 py-7 glass border border-white/10 rounded-[2.5rem] font-black text-lg text-white hover:bg-white/5 transition-all"
          >
            Share Victory
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default ResultsDashboard;
