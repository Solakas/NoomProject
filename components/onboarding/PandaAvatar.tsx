
import React from 'react';

interface PandaAvatarProps {
  pose?: 
    | 'age' | 'gender' | 'height' | 'activity' | 'weight' | 'target' | 'projection'
    // Behavioral Profiles
    | 'proof_seeker' | 'all_or_nothing' | 'comfort_eater' | 'curious_learner'
    // Nutrition Profiles
    | 'snacker' | 'evening_eater' | 'carb_lover' | 'balanced_but_chaotic';
  className?: string;
}

export const PandaAvatar: React.FC<PandaAvatarProps> = ({ pose = 'age', className = "w-48 h-48" }) => {
  // Common colors
  const c = {
    black: '#374151',
    white: '#FFFFFF',
    skin: '#FEC89A',
    cheek: '#FCA5A5',
    acc: '#A0DDE6', // Light blue accessories
    acc2: '#FDBA74', // Orange accessories
    green: '#86EFAC',
    red: '#FDA4AF',
    purple: '#D8B4FE',
    cookie: '#D97706'
  };

  return (
    <svg viewBox="0 0 200 200" className={`${className} drop-shadow-xl`} fill="none" xmlns="http://www.w3.org/2000/svg">
      <style>
        {`
          /* Blinking */
          @keyframes blink {
            0%, 90%, 100% { ry: 3.5; }
            95% { ry: 0.5; }
          }
          
          /* Waving */
          @keyframes wave {
            0%, 100% { transform: rotate(0deg); }
            50% { transform: rotate(15deg); }
          }
          
          /* Floating */
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-4px); }
          }
          
          /* Breathing */
          @keyframes breathe {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.02); }
          }
          
          /* Head Bob */
          @keyframes head-bob {
            0%, 100% { transform: rotate(0deg) translateY(0px); }
            33% { transform: rotate(2deg) translateY(1px); }
            66% { transform: rotate(-2deg) translateY(0px); }
          }
          
          /* Ear Twitching */
          @keyframes ear-wiggle-left {
            0%, 85%, 100% { transform: rotate(0deg); }
            90% { transform: rotate(-8deg); }
            95% { transform: rotate(0deg); }
          }
          
          @keyframes ear-wiggle-right {
            0%, 80%, 100% { transform: rotate(0deg); }
            85% { transform: rotate(8deg); }
            90% { transform: rotate(0deg); }
          }

          /* Juggling */
          @keyframes juggle {
            0% { transform: translateY(0); }
            50% { transform: translateY(-20px); }
            100% { transform: translateY(0); }
          }

          .eye-blink { animation: blink 4s infinite; transform-origin: center; }
          .hand-wave { animation: wave 2s infinite ease-in-out; transform-origin: 145px 150px; }
          .body-float { animation: float 4s infinite ease-in-out; }
          .body-breathe { animation: breathe 3s infinite ease-in-out; transform-origin: 100px 155px; }
          .head-anim { animation: head-bob 6s infinite ease-in-out; transform-origin: 100px 140px; }
          .ear-l { animation: ear-wiggle-left 5s infinite ease-in-out; transform-origin: 65px 65px; }
          .ear-r { animation: ear-wiggle-right 4.5s infinite ease-in-out; transform-origin: 135px 65px; }
          
          .acc-pulse { animation: pulse-scale 2s infinite ease-in-out; transform-origin: center; }
          .juggle-1 { animation: juggle 1s infinite ease-in-out 0s; }
          .juggle-2 { animation: juggle 1s infinite ease-in-out 0.3s; }
          .juggle-3 { animation: juggle 1s infinite ease-in-out 0.6s; }

          @keyframes pulse-scale { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
        `}
      </style>

      {/* --- Background Circle --- */}
      <circle cx="100" cy="120" r="70" fill="#F3F4F6" className="dark:fill-white/5" />

      <g className={`body-float ${pose === 'activity' ? 'acc-pulse' : ''}`}>
        
        {/* --- Background Accessories (Rendered BEFORE feet/body) --- */}
        {pose === 'weight' && (
             <rect x="40" y="185" width="120" height="20" fill={c.acc} stroke={c.black} strokeWidth="2" rx="5" />
        )}
        
        {pose === 'evening_eater' && (
             <g>
                <path d="M160 40 Q150 40 145 50 Q140 60 150 70 Q160 80 165 70 Q170 60 160 40" fill="#FEF3C7" stroke={c.black} strokeWidth="2" />
                <circle cx="30" cy="50" r="2" fill="#FFF" />
                <circle cx="170" cy="30" r="2" fill="#FFF" />
                <circle cx="20" cy="90" r="2" fill="#FFF" />
             </g>
        )}

        {/* --- Feet --- */}
        <ellipse cx="75" cy="190" rx="14" ry="10" fill={c.black} />
        <ellipse cx="125" cy="190" rx="14" ry="10" fill={c.black} />

        {/* --- Body --- */}
        <ellipse 
            cx="100" cy="155" rx="50" ry="45" 
            fill={c.white} stroke={c.black} strokeWidth="3" 
            className="body-breathe"
        />
        
        {/* --- Head Group --- */}
        <g className="head-anim">
            {/* Ears */}
            <circle cx="65" cy="65" r="18" fill={c.black} className="ear-l" />
            <circle cx="135" cy="65" r="18" fill={c.black} className="ear-r" />

            {/* Face Shape */}
            <ellipse cx="100" cy="100" rx="55" ry="48" fill={c.white} stroke={c.black} strokeWidth="3" />

            {/* Eye Patches */}
            <ellipse cx="75" cy="95" rx="14" ry="18" fill={c.black} transform="rotate(20 75 95)" />
            <ellipse cx="125" cy="95" rx="14" ry="18" fill={c.black} transform="rotate(-20 125 95)" />

            {/* Eyes */}
            {pose === 'weight' || pose === 'evening_eater' ? (
                <>
                  <circle cx="78" cy="100" r="3.5" fill={c.white} />
                  <circle cx="122" cy="100" r="3.5" fill={c.white} />
                </>
            ) : (
                <>
                  <ellipse cx="78" cy="92" rx="3.5" ry="3.5" fill={c.white} className="eye-blink" />
                  <ellipse cx="122" cy="92" rx="3.5" ry="3.5" fill={c.white} className="eye-blink" />
                </>
            )}

            {/* Nose */}
            <path d="M94 108 Q100 114 106 108 L100 115 Z" fill={c.black} />

            {/* Mouth */}
            {pose === 'activity' || pose === 'snacker' || pose === 'carb_lover' ? (
               <path d="M96 122 Q100 126 104 122" stroke={c.black} strokeWidth="2" strokeLinecap="round" />
            ) : (
               <path d="M100 115 V122 M90 125 Q100 132 110 125" stroke={c.black} strokeWidth="2" strokeLinecap="round" fill="none" />
            )}

            {/* Cheeks */}
            <circle cx="65" cy="110" r="6" fill={c.cheek} opacity="0.6" />
            <circle cx="135" cy="110" r="6" fill={c.cheek} opacity="0.6" />
            
            {/* Head Accessories */}
            {pose === 'evening_eater' && (
               <path d="M70 60 L100 20 L130 60 Z" fill={c.acc} stroke={c.black} strokeWidth="2" opacity="0.9" />
            )}
            
            {pose === 'curious_learner' && (
               <g transform="translate(120, 40)">
                  <circle cx="0" cy="0" r="15" fill="#FEF3C7" stroke={c.black} strokeWidth="2" />
                  <path d="M-5 15 L5 15 L0 20 Z" fill={c.black} />
                  <line x1="0" y1="-10" x2="0" y2="-20" stroke="#FEF3C7" strokeWidth="2" />
                  <line x1="10" y1="0" x2="20" y2="0" stroke="#FEF3C7" strokeWidth="2" />
               </g>
            )}
        </g>

        {/* --- Arms & Accessories (Rendered AFTER body) --- */}
        
        {pose === 'age' && (
          <g>
            {/* Party Hat */}
            <g className="head-anim">
                <path d="M85 60 L100 15 L115 60 Z" fill={c.acc} stroke={c.black} strokeWidth="2" />
                <circle cx="100" cy="15" r="5" fill={c.acc2} stroke={c.black} strokeWidth="2" />
            </g>
            {/* Left Arm (Down) */}
            <path d="M55 150 Q45 160 50 170" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
            <circle cx="50" cy="170" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />

            {/* Right Arm (Waving) */}
            <g className="hand-wave">
               <path d="M145 150 Q155 135 160 110" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
               <circle cx="160" cy="110" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
            </g>
          </g>
        )}

        {pose === 'gender' && (
          <g>
             {/* Thinking Bubble */}
             <g style={{ animation: 'float 3s infinite ease-in-out reverse' }}>
                 <path d="M140 50 Q170 30 180 60 Q190 90 160 85 L150 95" fill="white" stroke={c.acc} strokeWidth="2" />
                 <text x="155" y="75" fontSize="24" fill={c.acc} fontFamily="sans-serif" fontWeight="bold">?</text>
             </g>
             {/* Hand on chin */}
             <path d="M55 150 Q50 130 75 135" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
             <circle cx="75" cy="135" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
             
             {/* Right Hand Down */}
             <path d="M145 150 Q155 160 150 170" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
             <circle cx="150" cy="170" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
          </g>
        )}

        {pose === 'height' && (
          <g>
             {/* Ruler */}
             <rect x="160" y="40" width="15" height="140" fill="#F3F4F6" stroke={c.black} strokeWidth="2" rx="2" />
             {[60, 80, 100, 120, 140, 160].map(y => (
                 <line key={y} x1="160" y1={y} x2="170" y2={y} stroke={c.black} strokeWidth="2" />
             ))}
             
             {/* Left Arm Down */}
             <path d="M55 150 Q45 160 50 170" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
             <circle cx="50" cy="170" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />

             {/* Right Hand Measuring */}
             <g className="head-anim">
                 <path d="M145 150 Q165 100 145 55" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                 <circle cx="145" cy="55" r="10" fill={c.white} stroke={c.black} strokeWidth="3" />
             </g>
          </g>
        )}

        {pose === 'activity' && (
          <g>
             {/* Headband */}
             <g className="head-anim">
                 <path d="M60 75 Q100 65 140 75" stroke={c.acc2} strokeWidth="8" strokeLinecap="round" opacity="0.9" />
                 <path d="M150 90 Q150 100 145 105 Q140 100 140 90 Q145 80 150 90" fill="#60A5FA" />
             </g>
             {/* Arms Flexing */}
             <path d="M55 150 Q30 120 50 90" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
             <circle cx="50" cy="90" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
             
             <path d="M145 150 Q170 120 150 90" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
             <circle cx="150" cy="90" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
          </g>
        )}

        {pose === 'weight' && (
          <g>
             {/* Hands down - Scale is now rendered before body */}
             <path d="M55 150 Q45 155 50 165" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
             <circle cx="50" cy="165" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
             
             <path d="M145 150 Q155 155 150 165" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
             <circle cx="150" cy="165" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
          </g>
        )}

        {(pose === 'target' || pose === 'all_or_nothing') && (
          <g>
             {/* Star Badge / Trophy */}
             <circle cx="100" cy="150" r="25" fill={c.acc2} stroke={c.black} strokeWidth="2" />
             <path d="M100 135 L104 147 H116 L107 154 L110 166 L100 159 L90 166 L93 154 L84 147 H96 Z" fill="#FEF3C7" stroke="none" />
             {/* Hands holding it */}
             <path d="M55 150 Q65 155 75 150" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
             <circle cx="75" cy="150" r="10" fill={c.white} stroke={c.black} strokeWidth="3" />
             
             <path d="M145 150 Q135 155 125 150" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
             <circle cx="125" cy="150" r="10" fill={c.white} stroke={c.black} strokeWidth="3" />
          </g>
        )}

        {(pose === 'projection' || pose === 'proof_seeker') && (
          <g>
             {/* Glasses */}
             <g className="head-anim" opacity="0.8">
                <circle cx="80" cy="92" r="16" stroke={c.black} strokeWidth="2" fill={c.acc} fillOpacity="0.3" />
                <circle cx="120" cy="92" r="16" stroke={c.black} strokeWidth="2" fill={c.acc} fillOpacity="0.3" />
                <line x1="96" y1="92" x2="104" y2="92" stroke={c.black} strokeWidth="2" />
             </g>
             {pose === 'proof_seeker' ? (
                 // Holding Checklist
                 <g>
                    <rect x="60" y="140" width="40" height="50" fill="#FFF" stroke={c.black} strokeWidth="2" transform="rotate(-10 60 140)" />
                    <line x1="65" y1="150" x2="90" y2="150" stroke={c.black} strokeWidth="2" transform="rotate(-10 60 140)" />
                    <line x1="65" y1="160" x2="90" y2="160" stroke={c.black} strokeWidth="2" transform="rotate(-10 60 140)" />
                    {/* Hands holding it */}
                    <path d="M55 150 Q50 150 60 165" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                    <circle cx="60" cy="165" r="10" fill={c.white} stroke={c.black} strokeWidth="3" />
                    <path d="M145 150 Q155 160 150 170" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                    <circle cx="150" cy="170" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
                 </g>
             ) : (
                 // Tie & Neutral Hands
                 <>
                    <g className="body-breathe">
                        <path d="M100 130 L85 170 L100 185 L115 170 Z" fill={c.acc} stroke={c.black} strokeWidth="2" />
                        <circle cx="100" cy="130" r="5" fill={c.acc} stroke={c.black} strokeWidth="2" />
                    </g>
                    <path d="M55 150 Q45 160 50 170" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                    <circle cx="50" cy="170" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
                    <path d="M145 150 Q155 160 150 170" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                    <circle cx="150" cy="170" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
                 </>
             )}
          </g>
        )}

        {pose === 'comfort_eater' && (
            <g>
                {/* Hugging Heart */}
                <path d="M100 140 C80 120 60 140 60 160 C60 180 90 200 100 205 C110 200 140 180 140 160 C140 140 120 120 100 140 Z" fill={c.red} stroke={c.black} strokeWidth="2" />
                {/* Arms Hugging */}
                <path d="M55 150 Q60 160 80 165" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="80" cy="165" r="10" fill={c.white} stroke={c.black} strokeWidth="3" />
                <path d="M145 150 Q140 160 120 165" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="120" cy="165" r="10" fill={c.white} stroke={c.black} strokeWidth="3" />
            </g>
        )}

        {pose === 'curious_learner' && (
            <g>
                {/* Holding Magnifying Glass */}
                <g transform="rotate(20 140 140)">
                    <circle cx="140" cy="120" r="15" fill="#E0F2FE" stroke={c.black} strokeWidth="2" opacity="0.8" />
                    <line x1="140" y1="135" x2="140" y2="160" stroke={c.black} strokeWidth="4" />
                </g>
                {/* Right Arm Holding */}
                <path d="M145 150 Q150 140 140 160" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="140" cy="160" r="10" fill={c.white} stroke={c.black} strokeWidth="3" />
                
                {/* Left Arm Thinking */}
                <path d="M55 150 Q50 130 75 135" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="75" cy="135" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
            </g>
        )}

        {pose === 'snacker' && (
            <g>
                {/* Holding Cookie */}
                <circle cx="130" cy="140" r="12" fill={c.cookie} stroke={c.black} strokeWidth="2" />
                <circle cx="126" cy="136" r="1.5" fill="#78350F" />
                <circle cx="134" cy="138" r="1.5" fill="#78350F" />
                <circle cx="130" cy="144" r="1.5" fill="#78350F" />
                
                {/* Right Arm eating */}
                <path d="M145 150 Q150 130 135 145" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="135" cy="145" r="10" fill={c.white} stroke={c.black} strokeWidth="3" />
                
                {/* Left Arm belly rub */}
                <path d="M55 150 Q70 160 85 170" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="85" cy="170" r="10" fill={c.white} stroke={c.black} strokeWidth="3" />
            </g>
        )}

        {pose === 'evening_eater' && (
            <g>
                {/* Relaxed Arms */}
                <path d="M55 150 Q45 160 50 170" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="50" cy="170" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
                <path d="M145 150 Q155 160 150 170" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="150" cy="170" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
            </g>
        )}

        {pose === 'carb_lover' && (
            <g>
                {/* Baguette shape */}
                <path d="M70 140 Q100 120 130 140 Q120 160 100 165 Q80 160 70 140 Z" fill="#FCD34D" stroke={c.black} strokeWidth="2" />
                <path d="M80 135 L90 145 M100 130 L110 140" stroke={c.black} strokeWidth="1" opacity="0.5" />
                
                {/* Arms holding */}
                <path d="M55 150 Q60 140 75 150" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="75" cy="150" r="10" fill={c.white} stroke={c.black} strokeWidth="3" />
                
                <path d="M145 150 Q140 140 125 150" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="125" cy="150" r="10" fill={c.white} stroke={c.black} strokeWidth="3" />
            </g>
        )}

        {pose === 'balanced_but_chaotic' && (
            <g>
                {/* Juggling balls */}
                <circle cx="60" cy="80" r="8" fill={c.acc} stroke={c.black} strokeWidth="2" className="juggle-1" />
                <circle cx="100" cy="60" r="8" fill={c.acc2} stroke={c.black} strokeWidth="2" className="juggle-2" />
                <circle cx="140" cy="80" r="8" fill={c.red} stroke={c.black} strokeWidth="2" className="juggle-3" />

                {/* Arms Up */}
                <path d="M55 150 Q45 120 50 100" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="50" cy="100" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
                
                <path d="M145 150 Q155 120 150 100" stroke={c.black} strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="150" cy="100" r="11" fill={c.white} stroke={c.black} strokeWidth="3" />
            </g>
        )}

      </g>
    </svg>
  );
};
