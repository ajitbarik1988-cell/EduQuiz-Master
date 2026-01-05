
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { StudentProfile } from '../types';

interface Props {
  onComplete: (profile: StudentProfile) => void;
}

const ProfileSetup: React.FC<Props> = ({ onComplete }) => {
  const [formData, setFormData] = useState({
    name: '',
    grade: 'Class 10',
    school: '',
    rollNumber: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      ...formData,
      subjects: ['Science', 'History'],
      xp: 0,
      streak: 1,
      badges: []
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, type: "spring", damping: 15 }}
      className="glass rounded-[3rem] p-10 max-w-md mx-auto relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-2 accent-gradient" />
      
      <div className="flex justify-center mb-8">
        <div className="relative">
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ repeat: Infinity, duration: 3 }}
            className="absolute inset-0 hero-gradient rounded-full blur-2xl"
          />
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="relative w-24 h-24 hero-gradient rounded-[2rem] flex items-center justify-center text-white text-4xl font-black shadow-2xl border border-white/20"
          >
            {formData.name ? formData.name[0].toUpperCase() : '?'}
          </motion.div>
        </div>
      </div>
      
      <h1 className="text-3xl font-black text-center mb-2 tracking-tight text-white">Create Identity</h1>
      <p className="text-slate-400 text-center mb-10 font-bold uppercase tracking-widest text-[10px]">Join the EduQuiz Master league!</p>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Hero Name</label>
          <input 
            required
            className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:border-indigo-500 outline-none transition-all font-semibold text-white placeholder:text-slate-600"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
            placeholder="Your full name"
          />
        </div>
        
        <div>
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Academy Level</label>
          <select 
            className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:border-indigo-500 outline-none font-semibold text-white appearance-none"
            value={formData.grade}
            onChange={e => setFormData({...formData, grade: e.target.value})}
          >
            {Array.from({length: 12}, (_, i) => `Class ${i + 1}`).map(g => (
              <option key={g} value={g} className="bg-slate-900">{g}</option>
            ))}
          </select>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Rank #</label>
            <input 
              className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:border-indigo-500 outline-none font-semibold text-white placeholder:text-slate-600"
              value={formData.rollNumber}
              onChange={e => setFormData({...formData, rollNumber: e.target.value})}
              placeholder="Roll No."
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Institution</label>
            <input 
              className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:border-indigo-500 outline-none font-semibold text-white placeholder:text-slate-600"
              value={formData.school}
              onChange={e => setFormData({...formData, school: e.target.value})}
              placeholder="School name"
            />
          </div>
        </div>

        <motion.button 
          type="submit"
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="w-full hero-gradient text-white font-black py-5 rounded-[1.5rem] transition-all shadow-2xl shadow-indigo-500/20 mt-4 text-lg"
        >
          Begin Adventure
        </motion.button>
      </form>
    </motion.div>
  );
};

export default ProfileSetup;
