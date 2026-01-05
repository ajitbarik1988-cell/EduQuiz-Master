
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateQuizFromContent } from '../geminiService';
import { Difficulty, QuizSession, QuestionPattern } from '../types';

interface Props {
  onQuizGenerated: (session: QuizSession) => void;
  onBack: () => void;
}

const ProcessingOverlay: React.FC<{ topic: string, totalQuestions: number }> = ({ topic, totalQuestions }) => {
  const [statusIndex, setStatusIndex] = useState(0);
  const statuses = [
    "Initializing Neural Core...",
    `Scanning "${topic}" Context...`,
    "Extracting Semantic Entities...",
    "Synthesizing Question Patterns...",
    "Validating Logical Consistency...",
    "Calibrating Difficulty Spikes...",
    "Finalizing Master Quiz...",
    "Ready for Deployment."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStatusIndex(prev => (prev < statuses.length - 1 ? prev + 1 : prev));
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0d0f1a]/95 backdrop-blur-2xl overflow-hidden"
    >
      {/* Background Particles */}
      <div className="absolute inset-0">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: window.innerHeight + 100,
              opacity: 0 
            }}
            animate={{ 
              y: -100,
              opacity: [0, 0.5, 0],
              rotate: 360
            }}
            transition={{ 
              duration: Math.random() * 5 + 5, 
              repeat: Infinity, 
              delay: Math.random() * 5 
            }}
            className="absolute w-1 h-1 bg-indigo-500 rounded-full blur-[1px]"
          />
        ))}
      </div>

      <div className="relative z-10 text-center max-w-lg w-full px-6">
        {/* Holographic Core */}
        <div className="relative w-64 h-64 mx-auto mb-16">
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: 360,
              borderWidth: ['2px', '8px', '2px']
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border-2 border-indigo-500/30 blur-md"
          />
          <motion.div
            animate={{ 
              scale: [1.2, 1, 1.2],
              rotate: -360
            }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            className="absolute inset-4 rounded-full border-2 border-cyan-500/20 blur-sm"
          />
          
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              animate={{ 
                boxShadow: [
                  "0 0 20px rgba(99, 102, 241, 0.2)",
                  "0 0 60px rgba(99, 102, 241, 0.6)",
                  "0 0 20px rgba(99, 102, 241, 0.2)"
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-32 h-32 hero-gradient rounded-[2.5rem] flex items-center justify-center shadow-2xl relative overflow-hidden group"
            >
              <motion.div
                animate={{ y: [-100, 150] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                className="absolute top-0 left-0 w-full h-1 bg-white/40 blur-[2px] z-20"
              />
              <span className="text-5xl">🧠</span>
            </motion.div>
          </div>

          {/* Orbiting Atoms */}
          {[0, 120, 240].map((angle, i) => (
            <motion.div
              key={i}
              animate={{ rotate: 360 }}
              transition={{ duration: 3 + i, repeat: Infinity, ease: "linear" }}
              className="absolute inset-[-20px] pointer-events-none"
            >
              <div 
                className="w-4 h-4 rounded-full bg-white shadow-[0_0_15px_rgba(255,255,255,0.8)] absolute top-0 left-1/2 -translate-x-1/2"
                style={{ transform: `rotate(${angle}deg)` }}
              />
            </motion.div>
          ))}
        </div>

        <motion.div
          key={statusIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <h2 className="text-3xl font-black text-white tracking-tighter uppercase italic">
            AI Crafting Masterpiece
          </h2>
          <div className="flex items-center justify-center gap-3">
            <div className="h-[1px] flex-grow bg-gradient-to-r from-transparent to-white/20" />
            <span className="text-indigo-400 font-black text-[10px] tracking-[0.4em] uppercase">
              {statuses[statusIndex]}
            </span>
            <div className="h-[1px] flex-grow bg-gradient-to-l from-transparent to-white/20" />
          </div>
          <p className="text-slate-500 font-bold text-xs">
            Constructing <span className="text-white">{totalQuestions}</span> High-Value Challenges
          </p>
        </motion.div>

        {/* Real-time Progress Bar */}
        <div className="mt-12 w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5 relative">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: `${((statusIndex + 1) / statuses.length) * 100}%` }}
            className="h-full hero-gradient shadow-[0_0_15px_rgba(99,102,241,0.5)]"
          />
        </div>
      </div>
    </motion.div>
  );
};

const ContentUpload: React.FC<Props> = ({ onQuizGenerated, onBack }) => {
  const [method, setMethod] = useState<'camera' | 'upload' | 'text'>('upload');
  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState('Science');
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);
  const [manualText, setManualText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  
  const [selectedPatterns, setSelectedPatterns] = useState<QuestionPattern[]>([QuestionPattern.MCQ]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    setMethod('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert("Could not access camera");
      setMethod('upload');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const data = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(data);
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    }
  };

  const togglePattern = (pattern: QuestionPattern) => {
    setSelectedPatterns(prev => 
      prev.includes(pattern) 
        ? prev.filter(p => p !== pattern) 
        : [...prev, pattern]
    );
  };

  const handleGenerate = async () => {
    if (!topic) return alert("Please enter a topic name");
    if (selectedPatterns.length === 0) return alert("Please select at least one pattern");
    
    setIsProcessing(true);
    try {
      const questions = await generateQuizFromContent(
        manualText || "User provided content", 
        topic, 
        difficulty,
        selectedPatterns,
        capturedImage || undefined
      );

      const session: QuizSession = {
        id: Math.random().toString(36).substr(2, 9),
        topic,
        subject,
        difficulty,
        questions,
        currentQuestionIndex: 0,
        score: 0,
        startTime: Date.now(),
        answers: {},
        patternProgress: Object.values(QuestionPattern).reduce((acc, p) => ({ ...acc, [p]: 0 }), {} as Record<QuestionPattern, number>)
      };
      
      onQuizGenerated(session);
    } catch (err) {
      alert("Error generating quiz. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const difficultyIcons = {
    [Difficulty.EASY]: '🛡️',
    [Difficulty.MEDIUM]: '⚔️',
    [Difficulty.HARD]: '🌋',
  };

  const patternInfo = [
    { id: QuestionPattern.ONE_WORD, label: 'One Word', icon: '🔤' },
    { id: QuestionPattern.NAME_2, label: 'Name 2', icon: '✌️' },
    { id: QuestionPattern.FILL_BLANKS, label: 'Fill Blanks', icon: '📝' },
    { id: QuestionPattern.MCQ, label: 'MCQs', icon: '☑️' },
    { id: QuestionPattern.DIFFERENTIATE, label: 'Comparison', icon: '⚖️' },
    { id: QuestionPattern.MATCHING, label: 'Matching', icon: '🔗' },
    { id: QuestionPattern.TRUE_FALSE, label: 'True/False', icon: '🧐' },
  ];

  return (
    <>
      <AnimatePresence>
        {isProcessing && <ProcessingOverlay topic={topic} totalQuestions={selectedPatterns.length * 30} />}
      </AnimatePresence>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="glass rounded-[3.5rem] p-10 max-w-3xl mx-auto space-y-10 relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <motion.button 
              whileHover={{ scale: 1.1, x: -5 }}
              whileTap={{ scale: 0.9 }}
              onClick={onBack} 
              className="p-4 bg-white/10 hover:bg-white/20 rounded-[1.5rem] text-white transition-all border border-white/10"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
            </motion.button>
            <h2 className="text-4xl font-black text-white tracking-tight text-shadow-xl">Challenge Setup</h2>
          </div>
          
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Target Intel</p>
             <p className="text-2xl font-black gradient-text">{selectedPatterns.length * 30} Qs</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 p-2 bg-white/5 rounded-[2.5rem] border border-white/10">
          {[
            { id: 'camera', label: 'Scanner', icon: '📷', fn: startCamera },
            { id: 'upload', label: 'Archivist', icon: '📂', fn: () => setMethod('upload') },
            { id: 'text', label: 'Manual', icon: '✍️', fn: () => setMethod('text') }
          ].map(m => (
            <button
              key={m.id}
              onClick={m.fn}
              className={`py-6 rounded-[2rem] flex flex-col items-center gap-2 transition-all ${method === m.id ? 'bg-white/10 shadow-2xl text-accent-start border border-white/10' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <span className="text-3xl">{m.icon}</span>
              <span className="text-[10px] font-black uppercase tracking-widest">{m.label}</span>
            </button>
          ))}
        </div>

        <div className="space-y-4 border-2 border-dashed border-white/10 rounded-[3rem] overflow-hidden min-h-[300px] flex items-center justify-center relative bg-black/20 shadow-inner">
          <AnimatePresence mode="wait">
            {method === 'camera' && !capturedImage && (
              <motion.div 
                key="cam"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="relative w-full h-full flex flex-col items-center"
              >
                <video ref={videoRef} autoPlay playsInline className="w-full h-[300px] object-cover rounded-[2.5rem]" />
                <button 
                  onClick={capturePhoto}
                  className="absolute bottom-6 bg-white p-2 rounded-full border-[10px] border-indigo-500/30 shadow-3xl transition-transform hover:scale-110 active:scale-90"
                >
                  <div className="w-12 h-12 hero-gradient rounded-full flex items-center justify-center">
                     <div className="w-6 h-6 border-4 border-white/40 rounded-full" />
                  </div>
                </button>
              </motion.div>
            )}

            {method === 'camera' && capturedImage && (
              <motion.div 
                key="cap"
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                className="w-full h-full relative p-6"
              >
                <img src={capturedImage} className="w-full max-h-[250px] object-contain rounded-[2rem] shadow-2xl border border-white/10" />
                <button 
                  onClick={() => setCapturedImage(null)} 
                  className="absolute top-10 right-10 secondary-gradient text-white p-4 rounded-2xl shadow-xl hover:shadow-rose-500/20 transition-all"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </motion.div>
            )}

            {method === 'upload' && (
              <motion.div key="up" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center p-8">
                <input type="file" id="file-upload" className="hidden" accept="image/*,.pdf" />
                <label htmlFor="file-upload" className="cursor-pointer group">
                  <div className="relative mb-6">
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
                      transition={{ repeat: Infinity, duration: 4 }}
                      className="absolute inset-0 hero-gradient rounded-full blur-3xl"
                    />
                    <div className="relative w-24 h-24 glass text-white rounded-[2rem] flex items-center justify-center mx-auto text-4xl shadow-2xl group-hover:scale-110 transition-transform">📁</div>
                  </div>
                  <p className="font-black text-xl text-white tracking-tight">Sync Knowledge Base</p>
                  <p className="text-[10px] text-slate-500 font-bold mt-2 uppercase tracking-widest">PDF, PNG, or JPEG</p>
                </label>
              </motion.div>
            )}

            {method === 'text' && (
              <motion.textarea
                key="txt"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                value={manualText}
                onChange={e => setManualText(e.target.value)}
                placeholder="Paste the source material here to feed the AI..."
                className="w-full h-full p-8 bg-transparent outline-none resize-none min-h-[300px] font-medium text-lg text-white placeholder:text-slate-700"
              />
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 ml-1">Target Subject (Topic)</label>
            <input 
              value={topic}
              onChange={e => setTopic(e.target.value)}
              className="w-full px-8 py-5 bg-white/5 border border-white/10 rounded-[1.5rem] focus:border-indigo-500 transition-all font-bold text-white placeholder:text-slate-700"
              placeholder="e.g. Quantum Physics or World War II"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 ml-1">Strategic Difficulty</label>
              <div className="flex gap-2 bg-white/5 p-1.5 rounded-[1.5rem] border border-white/10">
                {[Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD].map(d => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex flex-col items-center justify-center gap-1.5 overflow-hidden relative group ${difficulty === d ? 'hero-gradient text-white shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    <motion.span
                      key={`icon-${d}`}
                      initial={false}
                      animate={difficulty === d ? { scale: [1, 1.2, 1] } : { scale: 0.85 }}
                      className="text-xl"
                    >
                      {difficultyIcons[d]}
                    </motion.span>
                    <span className="relative z-10">{d}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
               <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 ml-1">Pattern Configuration</label>
               <div className="flex flex-wrap gap-2">
                 {patternInfo.map(p => (
                   <motion.button
                     key={p.id}
                     whileHover={{ scale: 1.05 }}
                     whileTap={{ scale: 0.95 }}
                     onClick={() => togglePattern(p.id as QuestionPattern)}
                     className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all flex items-center gap-2 ${selectedPatterns.includes(p.id as QuestionPattern) ? 'hero-gradient text-white border-white/20 shadow-lg' : 'bg-white/5 text-slate-500 border-white/5'}`}
                   >
                     <span>{p.icon}</span>
                     <span>{p.label}</span>
                   </motion.button>
                 ))}
               </div>
            </div>
          </div>
        </div>

        <motion.button
          disabled={isProcessing}
          whileHover={{ scale: 1.02, y: -5 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerate}
          className={`w-full py-7 rounded-[2rem] font-black text-2xl shadow-3xl transition-all flex items-center justify-center gap-4 hero-gradient text-white hover:shadow-indigo-500/20`}
        >
          <span>INITIATE SYNTHESIS</span>
          <span className="text-3xl animate-bounce">⚡</span>
        </motion.button>
        <canvas ref={canvasRef} className="hidden" />
      </motion.div>
    </>
  );
};

export default ContentUpload;
