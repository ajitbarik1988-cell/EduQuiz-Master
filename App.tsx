
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StudentProfile, QuizSession, Difficulty } from './types';
import ProfileSetup from './components/ProfileSetup';
import Dashboard from './components/Dashboard';
import ContentUpload from './components/ContentUpload';
import QuizInterface from './components/QuizInterface';
import ResultsDashboard from './components/ResultsDashboard';

const App: React.FC = () => {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [currentView, setCurrentView] = useState<'profile' | 'dashboard' | 'upload' | 'quiz' | 'results'>('profile');
  const [activeSession, setActiveSession] = useState<QuizSession | null>(null);
  const [history, setHistory] = useState<QuizSession[]>([]);

  useEffect(() => {
    const savedProfile = localStorage.getItem('eduquiz_profile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
      setCurrentView('dashboard');
    }
  }, []);

  const handleProfileComplete = (newProfile: StudentProfile) => {
    setProfile(newProfile);
    localStorage.setItem('eduquiz_profile', JSON.stringify(newProfile));
    setCurrentView('dashboard');
  };

  const startQuiz = (session: QuizSession) => {
    setActiveSession(session);
    setCurrentView('quiz');
  };

  const finishQuiz = (session: QuizSession) => {
    setActiveSession(session);
    setHistory(prev => [session, ...prev]);
    setCurrentView('results');
    
    if (profile) {
      const updatedProfile = { 
        ...profile, 
        xp: profile.xp + session.score * 10,
        streak: profile.streak + 1 
      };
      setProfile(updatedProfile);
      localStorage.setItem('eduquiz_profile', JSON.stringify(updatedProfile));
    }
  };

  return (
    <div className="min-h-[100dvh] transition-colors duration-500 overflow-x-hidden relative flex flex-col">
      <main className="flex-grow max-w-4xl mx-auto w-full p-4 md:p-8 relative z-10 flex flex-col">
        <AnimatePresence mode="wait">
          {currentView === 'profile' && (
            <div className="flex-grow flex items-center justify-center">
              <ProfileSetup key="profile" onComplete={handleProfileComplete} />
            </div>
          )}
          
          {profile && currentView === 'dashboard' && (
            <Dashboard 
              key="dashboard"
              profile={profile} 
              history={history}
              onStartNew={() => setCurrentView('upload')} 
            />
          )}

          {currentView === 'upload' && (
            <ContentUpload 
              key="upload"
              onQuizGenerated={startQuiz}
              onBack={() => setCurrentView('dashboard')}
            />
          )}

          {activeSession && currentView === 'quiz' && (
            <QuizInterface 
              key="quiz"
              session={activeSession}
              onFinish={finishQuiz}
              onCancel={() => setCurrentView('dashboard')}
            />
          )}

          {activeSession && currentView === 'results' && (
            <ResultsDashboard 
              key="results"
              session={activeSession}
              onDone={() => setCurrentView('dashboard')}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default App;
