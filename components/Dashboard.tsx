
import React from 'react';
import { motion, Variants } from 'framer-motion';
import { StudentProfile, QuizSession } from '../types';

interface Props {
  profile: StudentProfile;
  history: QuizSession[];
  onStartNew: () => void;
}

const Dashboard: React.FC<Props> = ({ profile, history, onStartNew }) => {
  const container: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2
      }
    }
  };

  const item: Variants = {
    hidden: { y: 40, opacity: 0, scale: 0.95 },
    show: { 
      y: 0, 
      opacity: 1, 
      scale: 1,
      transition: { 
        type: "spring", 
        stiffness: 80,
        damping: 12
      } 
    }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-12 pb-24"
    >
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 px-4">
        <motion.div variants={item} className="flex items-center gap-6">
          {/* Pulsing Avatar */}
          <div className="relative">
            <motion.div 
              animate={{ 
                scale: [1, 1.15, 1],
                opacity: [0.3, 0.6, 0.3]
              }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              className="absolute inset-0 bg-indigo-500 rounded-full blur-xl"
            />
            <motion.div 
              whileHover={{ rotate: 5, scale: 1.05 }}
              className="relative w-24 h-24 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-[2rem] flex items-center justify-center text-white text-4xl font-black shadow-2xl border-2 border-white/20"
            >
              {profile.name[0].toUpperCase()}
            </motion.div>
          </div>
          
          <div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-2">
              Welcome, <span className="gradient-text">{profile.name}</span>
            </h1>
            <p className="text-slate-400 font-bold tracking-widest uppercase text-xs flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              {profile.grade} • {profile.school}
            </p>
          </div>
        </motion.div>
        
        <motion.div variants={item} className="flex gap-4">
          {[
            { label: 'Streak', value: profile.streak, icon: '🔥', color: 'orange' },
            { label: 'Level', value: Math.floor(profile.xp / 1000) + 1, icon: '✨', color: 'blue' }
          ].map(stat => (
            <motion.div 
              key={stat.label}
              whileHover={{ scale: 1.05, y: -5 }}
              className="glass px-6 py-4 rounded-[2rem] flex items-center gap-3"
            >
              <span className={`text-${stat.color}-400 font-black text-3xl`}>{stat.icon} {stat.value}</span>
              <div className="flex flex-col">
                <span className="text-slate-500 text-[10px] font-black uppercase tracking-tighter leading-none">{stat.label}</span>
                <span className="text-slate-400 text-[10px] font-black uppercase tracking-tighter leading-none">Status</span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Main Action Card */}
        <motion.div 
          variants={item}
          onClick={onStartNew}
          whileHover={{ scale: 1.02, y: -5 }}
          whileTap={{ scale: 0.98 }}
          className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-12 rounded-[3.5rem] text-white cursor-pointer shadow-3xl shadow-indigo-500/20 relative overflow-hidden group"
        >
          <div className="absolute -right-16 -top-16 w-80 h-80 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all duration-700" />
          <div className="relative z-10">
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4 }}
              className="mb-8 bg-white/20 w-20 h-20 rounded-3xl flex items-center justify-center shadow-2xl backdrop-blur-md border border-white/20"
            >
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"/></svg>
            </motion.div>
            <h2 className="text-4xl font-black mb-4 leading-tight tracking-tighter">Ignite Your<br/>Brain Power</h2>
            <p className="text-indigo-100 font-medium text-lg opacity-80">Upload your books and let AI craft a battle-ready quiz for you.</p>
          </div>
        </motion.div>

        {/* Achievement Card */}
        <motion.div variants={item} className="glass p-12 rounded-[3.5rem] flex flex-col relative overflow-hidden">
          <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl" />
          <h2 className="text-2xl font-black mb-8 flex items-center gap-3 relative z-10 text-white">
            <span className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-xl shadow-sm border border-white/10">🏆</span>
            Achievement Vault
          </h2>
          <div className="flex-grow flex items-center justify-center bg-white/5 rounded-[2.5rem] border border-white/10 relative z-10 overflow-hidden">
            {profile.badges.length > 0 ? (
              <div className="flex flex-wrap gap-6 p-6 justify-center">
                {profile.badges.map((b, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: i * 0.1, type: "spring" }}
                    whileHover={{ rotate: 15, scale: 1.2 }}
                    className="w-20 h-20 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-2xl border-2 border-white/20 shadow-xl flex items-center justify-center text-4xl"
                  >
                    🏅
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center p-8">
                <motion.div 
                  animate={{ y: [0, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className="text-6xl mb-4 opacity-20"
                >🔒</motion.div>
                <p className="text-slate-400 font-black text-sm uppercase tracking-widest">Vault is Sealed</p>
                <p className="text-slate-500 text-xs mt-2 font-bold italic">Score 90%+ to unlock badges!</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <motion.section variants={item} className="px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-black text-white tracking-tight">Recent Battles</h2>
          <motion.button whileHover={{ x: 5 }} className="text-indigo-400 font-black text-xs uppercase tracking-widest hover:text-indigo-300 flex items-center gap-2 transition-colors">
            Full History <span>→</span>
          </motion.button>
        </div>
        
        {history.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {history.map((session, idx) => (
              <motion.div 
                key={session.id} 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -10, rotate: 1 }}
                className="glass p-8 rounded-[3rem] flex flex-col gap-6 hover:border-indigo-500/50 transition-all group"
              >
                <div className="flex items-center gap-5">
                  <div className={`w-16 h-16 bg-gradient-to-tr ${idx % 2 === 0 ? 'from-indigo-500 to-blue-600' : 'from-purple-500 to-pink-600'} rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-2xl group-hover:scale-110 transition-transform`}>
                    {session.topic[0]}
                  </div>
                  <div>
                    <h3 className="font-black text-white line-clamp-1 text-lg tracking-tight">{session.topic}</h3>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">{new Date(session.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                  </div>
                </div>
                
                {/* Custom mastery indicator */}
                <div className="mt-auto space-y-3">
                  <div className="flex justify-between items-end">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Mastery</p>
                    <p className={`font-black text-xl ${Math.round((session.score / session.questions.length) * 100) >= 80 ? 'text-emerald-400' : 'text-indigo-400'}`}>
                      {Math.round((session.score / session.questions.length) * 100)}%
                    </p>
                  </div>
                  <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(session.score / session.questions.length) * 100}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className={`h-full bg-gradient-to-r ${Math.round((session.score / session.questions.length) * 100) >= 80 ? 'from-emerald-500 to-teal-400' : 'from-indigo-500 to-purple-500'}`}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24 glass border-2 border-dashed border-white/5 rounded-[4rem]"
          >
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4 }}
              className="text-8xl mb-6 inline-block"
            >🛸</motion.div>
            <p className="text-slate-400 font-black text-xl">The horizon is clear!</p>
            <p className="text-slate-500 font-medium mt-2 max-w-xs mx-auto">Your study journey awaits its first great expedition.</p>
          </motion.div>
        )}
      </motion.section>
    </motion.div>
  );
};

export default Dashboard;
