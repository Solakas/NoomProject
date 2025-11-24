
import React from 'react';

interface PandaAvatarProps {
  pose?: 'age' | 'gender' | 'height' | 'activity' | 'weight' | 'target' | 'projection';
  className?: string;
}

export const PandaAvatar: React.FC<PandaAvatarProps> = ({ pose = 'age', className = "w-56 h-56" }) => {
  // Base Panda Face & Body
  const renderBase = () => (
    <>
      {/* Ears */}
      <circle cx="60" cy="60" r="15" fill="#374151" />
      <circle cx="140" cy="60" r="15" fill="#374151" />
      
      {/* Head */}
      <circle cx="100" cy="100" r="50" fill="white" stroke="#374151" strokeWidth="3" />
      
      {/* Eyes */}
      <ellipse cx="80" cy="95" rx="12" ry="15" fill="#374151" transform="rotate(15 80 95)" />
      <ellipse cx="120" cy="95" rx="12" ry="15" fill="#374151" transform="rotate(-15 120 95)" />
      
      {/* Pupils */}
      <circle cx="82" cy="92" r="3" fill="white" />
      <circle cx="118" cy="92" r="3" fill="white" />
      
      {/* Nose */}
      <path d="M94 110 H106 L100 116 L94 110Z" fill="#374151" />
      
      {/* Mouth */}
      <path d="M100 116 V122 M90 125 Q100 130 110 125" stroke="#374151" strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  );

  // Poses variations (Accessories/Hands)
  const renderPose = () => {
    switch (pose) {
      case 'age':
        return (
          <g>
             {/* Birthday Hat */}
             <path d="M80 60 L100 20 L120 60 Z" fill="#FEC89A" stroke="#374151" strokeWidth="2" />
             <circle cx="100" cy="20" r="5" fill="#FCA5A5" />
             {/* Hands holding cheek */}
             <circle cx="60" cy="120" r="10" fill="white" stroke="#374151" strokeWidth="2" />
             <circle cx="140" cy="120" r="10" fill="white" stroke="#374151" strokeWidth="2" />
          </g>
        );
      case 'gender':
        return (
          <g>
             {/* Question mark bubble */}
             <path d="M140 50 Q160 30 170 50 T160 80 L150 90" stroke="#A0DDE6" strokeWidth="3" fill="none" strokeLinecap="round" />
             <circle cx="150" cy="100" r="3" fill="#A0DDE6" />
             {/* Neutral hands */}
             <circle cx="70" cy="140" r="10" fill="white" stroke="#374151" strokeWidth="2" />
             <circle cx="130" cy="140" r="10" fill="white" stroke="#374151" strokeWidth="2" />
          </g>
        );
      case 'height':
        return (
          <g>
             {/* Ruler on side */}
             <rect x="160" y="40" width="10" height="120" fill="#FEC89A" stroke="#374151" strokeWidth="2" rx="2" />
             <line x1="160" y1="60" x2="166" y2="60" stroke="#374151" strokeWidth="2" />
             <line x1="160" y1="80" x2="166" y2="80" stroke="#374151" strokeWidth="2" />
             <line x1="160" y1="100" x2="166" y2="100" stroke="#374151" strokeWidth="2" />
             <line x1="160" y1="120" x2="166" y2="120" stroke="#374151" strokeWidth="2" />
             {/* Hand measuring */}
             <circle cx="140" cy="60" r="10" fill="white" stroke="#374151" strokeWidth="2" />
          </g>
        );
      case 'activity':
        return (
          <g>
             {/* Sweatband */}
             <path d="M60 70 Q100 60 140 70" stroke="#F87171" strokeWidth="6" strokeLinecap="round" />
             {/* Sweat drop */}
             <path d="M150 90 Q150 100 145 105 Q140 100 140 90 Q145 80 150 90" fill="#A0DDE6" />
             {/* Arms up */}
             <path d="M50 100 Q30 80 40 60" stroke="#374151" strokeWidth="8" strokeLinecap="round" />
             <circle cx="40" cy="60" r="10" fill="white" stroke="#374151" strokeWidth="2" />
             <path d="M150 100 Q170 80 160 60" stroke="#374151" strokeWidth="8" strokeLinecap="round" />
             <circle cx="160" cy="60" r="10" fill="white" stroke="#374151" strokeWidth="2" />
          </g>
        );
      case 'weight':
        return (
          <g>
             {/* Scale under */}
             <rect x="60" y="150" width="80" height="10" fill="#9CA3AF" stroke="#374151" strokeWidth="2" rx="2" />
             {/* Looking down eyes override */}
             <circle cx="82" cy="95" r="3" fill="white" />
             <circle cx="118" cy="95" r="3" fill="white" />
             <circle cx="82" cy="100" r="3" fill="black" />
             <circle cx="118" cy="100" r="3" fill="black" />
          </g>
        );
      case 'target':
        return (
          <g>
             {/* Star in thought bubble */}
             <path d="M140 40 Q160 20 180 40 T180 70 L150 80" stroke="#FEC89A" strokeWidth="2" fill="white" />
             <path d="M160 35 L162 42 H170 L164 46 L166 54 L160 50 L154 54 L156 46 L150 42 H158 Z" fill="#F59E0B" />
             {/* Excited hands */}
             <circle cx="60" cy="130" r="10" fill="white" stroke="#374151" strokeWidth="2" />
             <circle cx="140" cy="130" r="10" fill="white" stroke="#374151" strokeWidth="2" />
          </g>
        );
      case 'projection':
        return (
          <g>
             {/* Glasses */}
             <circle cx="80" cy="95" r="14" stroke="#374151" strokeWidth="2" fill="none" />
             <circle cx="120" cy="95" r="14" stroke="#374151" strokeWidth="2" fill="none" />
             <line x1="94" y1="95" x2="106" y2="95" stroke="#374151" strokeWidth="2" />
             {/* Tie */}
             <path d="M100 125 L90 160 L100 170 L110 160 Z" fill="#3B82F6" />
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <svg viewBox="0 0 200 200" className={`${className} text-slate-800 dark:text-white`} fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#F0FDF4" className="dark:fill-slate-800/50" />
      {renderBase()}
      {renderPose()}
    </svg>
  );
};
