import React from 'react';
import { DisplayedBox } from '../types';

interface BoxDetailModalProps {
  box: DisplayedBox | null;
  onClose: () => void;
}

const BoxDetailModal: React.FC<BoxDetailModalProps> = ({ box, onClose }) => {
  if (!box) return null;

  // Derive text color for heading from background color for better contrast, simple approach
  const headingColorClass = box.color.includes('400') || box.color.includes('500') ? 
    box.color.replace('bg-', 'text-').replace('-400', '-800').replace('-500', '-900') : 
    box.color.replace('bg-', 'text-').replace('-600', '-50');


  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-opacity duration-300 ease-in-out"
      onClick={onClose} 
    >
      <div 
        className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[85vh] overflow-y-auto transform transition-all duration-300 ease-in-out scale-95 opacity-0 animate-modalShow"
        onClick={(e) => e.stopPropagation()} 
        style={{ animationName: 'modalShowAnim', animationDuration: '0.2s', animationFillMode: 'forwards' }}
      >
        <div className="flex justify-between items-start mb-4 pb-3 border-b border-gray-200">
          <div>
            <h3 className={`text-3xl font-bold ${headingColorClass}`}>{box.label}</h3>
            <p className="text-sm text-gray-500 mt-1">From: {box.collectionTitle}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 transition-colors p-1 -mt-1 -mr-1"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="space-y-3">
          <h4 className="text-xl font-semibold text-gray-700 mb-2">Contents:</h4>
          {box.contents.length > 0 ? (
            <ul className="space-y-2 text-gray-700">
              {box.contents.map((item) => (
                <li key={item.id} className="py-2 px-3 bg-gray-50 hover:bg-gray-100 rounded-md transition-colors">
                  <span className="font-medium text-gray-800">{item.title}</span>
                  {item.type && <span className="ml-2 text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full font-mono">{item.type}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 italic py-2">No detailed contents listed for this box.</p>
          )}
        </div>
      </div>
      <style>{`
        @keyframes modalShowAnim {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-modalShow {
          animation-name: modalShowAnim;
          animation-duration: 0.2s; /* Faster animation */
          animation-fill-mode: forwards;
          animation-timing-function: ease-out;
        }
      `}</style>
    </div>
  );
};

export default BoxDetailModal;
