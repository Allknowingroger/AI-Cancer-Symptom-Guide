
import React from 'react';

const Disclaimer: React.FC = () => {
  return (
    <div className="mb-8 p-4 border-l-4 border-amber-500 bg-amber-50 text-amber-900 rounded-r-lg shadow-sm" role="alert">
      <h2 className="font-bold mb-1 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-600"><path d="m12 9 2 2-2 2-2-2Z"/><path d="m12 19 2 2-2 2-2-2Z"/><path d="M5 9 3 7 5 5 7 7Z"/><path d="M17 9 15 7 17 5 19 7Z"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="M20 12h2"/><path d="M2 12h2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="m17.7 4.9-1.4 1.4"/><path d="m4.9 17.7 1.4 1.4"/></svg>
        Important Medical Disclaimer
      </h2>
      <p className="text-sm">
        This tool is for informational purposes ONLY and is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition. Never disregard professional medical advice or delay in seeking it because of something you have read on this application.
      </p>
    </div>
  );
};

export default Disclaimer;
