import React from 'react';

interface SafarLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Handcrafted Indian Highway Milestone (Meel Ka Patthar) Brand Emblem.
 * Symbolizes human connection: two paths uniting into one open road toward
 * a warm rising sun, cradling a terracotta heart and two companion birds.
 */
export const SafarLogo: React.FC<SafarLogoProps> = ({ className = '', size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-14 h-14'
  };

  const uid = React.useId().replace(/:/g, '');
  const clipId = `safar-milestone-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      className={`${sizeClasses[size]} shrink-0 drop-shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5 ${className}`}
      role="img"
      aria-label="Safar — The Journey Is Yours"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M 20 56 C 20 25, 37 10, 60 10 C 83 10, 100 25, 100 56 L 100 100 C 100 105.5, 95.5 109.5, 90 109.5 L 30 109.5 C 24.5 109.5, 20 105.5, 20 100 Z" />
        </clipPath>
      </defs>

      {/* Soft grounded shadow line under the milestone stone */}
      <line
        x1="25"
        y1="114.5"
        x2="95"
        y2="114.5"
        stroke="#C25933"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.45"
      />

      <g clipPath={`url(#${clipId})`}>
        {/* Warm Chalk Ivory Stone Lower Body */}
        <rect x="18" y="8" width="84" height="104" fill="#F5F0E6" />

        {/* Painted Terracotta Milestone Cap — Dawn Sky */}
        <path d="M 16 8 L 104 8 L 104 62 Q 60 56, 16 62 Z" fill="#C25933" />

        {/* Subtle Hand-Printed Dawn Glow Rings */}
        <circle cx="60" cy="54" r="24" fill="#E39E5C" opacity="0.28" />
        <circle cx="60" cy="54" r="16.5" fill="#F2CA8C" opacity="0.44" />

        {/* Rising Morning Sun */}
        <circle cx="60" cy="54" r="11" fill="#F5F0E6" />

        {/* Two Companion Birds Soaring Together */}
        <path
          d="M 35 36.5 C 38 32.5, 42.2 32.5, 45 35.5 C 47.4 32.5, 51.4 32.5, 54 35"
          fill="none"
          stroke="#F5F0E6"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 67.5 29 C 69.9 26.2, 73 26.2, 75 28.4 C 77 26.2, 80 26.2, 82.4 28.1"
          fill="none"
          stroke="#F5F0E6"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Rolling Ghat Hills in Monsoon Olive */}
        <path
          d="M 16 64 C 28 50.5, 42 49.5, 55.5 58 C 67.5 51, 84 48.5, 104 62 L 104 68 L 16 68 Z"
          fill="#5D6D4D"
        />

        {/* Deep Forest Mountain Pass */}
        <path
          d="M 16 68.5 C 30 57.5, 45 58.5, 56 63.5 L 64 63.5 C 75 58.5, 90 56.5, 104 67.5 L 104 70.5 Q 60 66, 16 70.5 Z"
          fill="#18251D"
        />

        {/* Two Paths Coming Together Into One Shared Road */}
        <path
          d="M 58 61.5
             C 56 68, 50 75, 42 84
             C 34 93, 27 101, 24 112
             L 39.5 112
             C 42.5 101, 49.5 90.5, 60 81
             C 70.5 90.5, 77.5 101, 80.5 112
             L 96 112
             C 93 101, 86 93, 78 84
             C 70 75, 64 68, 62 61.5 Z"
          fill="#18251D"
        />

        {/* Hand-Drawn Ivory Road Centerline Dashes */}
        <path d="M 60 65.5 L 60 70.5" stroke="#F5F0E6" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M 47.5 85.5 Q 43.5 90, 40.5 94.5" fill="none" stroke="#F5F0E6" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M 36.2 101 Q 34.2 104.5, 32.8 108" fill="none" stroke="#F5F0E6" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M 72.5 85.5 Q 76.5 90, 79.5 94.5" fill="none" stroke="#F5F0E6" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M 83.8 101 Q 85.8 104.5, 87.2 108" fill="none" stroke="#F5F0E6" strokeWidth="1.8" strokeLinecap="round" />

        {/* Warm Terracotta Heart Cradled at the Crossroads */}
        <path
          d="M 60 104
             C 59.4 103.5, 52.2 98.4, 52.2 93.8
             C 52.2 91.1, 54.4 89.2, 56.9 89.2
             C 58.5 89.2, 59.6 90.2, 60 91.3
             C 60.4 90.2, 61.5 89.2, 63.1 89.2
             C 65.6 89.2, 67.8 91.1, 67.8 93.8
             C 67.8 98.4, 60.6 103.5, 60 104 Z"
          fill="#C25933"
        />
      </g>

      {/* Tactile Warm Sandstone Rim */}
      <path
        d="M 20 56 C 20 25, 37 10, 60 10 C 83 10, 100 25, 100 56 L 100 100 C 100 105.5, 95.5 109.5, 90 109.5 L 30 109.5 C 24.5 109.5, 20 105.5, 20 100 Z"
        fill="none"
        stroke="#D6C4A5"
        strokeWidth="2.5"
      />
    </svg>
  );
};
