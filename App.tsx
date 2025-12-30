
import React from 'react';
import Header from './components/Header';
import Disclaimer from './components/Disclaimer';
import SymptomChecker from './components/SymptomChecker';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-base-100 font-sans">
      <Header />
      <main className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
        <Disclaimer />
        <SymptomChecker />
      </main>
      <footer className="text-center p-4 mt-8 text-text-secondary text-sm">
        <p>Information inspired by NICE guidance on cancer assessment. This is not a medical device.</p>
        <p>&copy; 2024 AI Cancer Symptom Guide. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;
