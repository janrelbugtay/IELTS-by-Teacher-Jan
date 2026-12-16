import React from 'react';

interface CambridgeShieldEmblemProps {
  filled: boolean;
  size?: number;
  highlight?: boolean;
  className?: string;
}

/**
 * Custom vector heraldic Cambridge University crest shield matching the
 * authentic Cambridge English Young Learners (Flyers) Statement of Results.
 */
export const CambridgeShieldEmblem: React.FC<CambridgeShieldEmblemProps> = ({
  filled,
  size = 44,
  highlight = false,
  className = '',
}) => {
  const height = Math.round(size * 1.16);

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 44 51"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`transition-transform duration-200 ease-out shrink-0 ${
        highlight ? 'scale-110' : 'scale-100'
      } ${className}`}
    >
      {/* Outer Escutcheon Shield Shape */}
      <path
        d="M3 4.5C3 3.4 3.9 2.5 5 2.5H39C40.1 2.5 41 3.4 41 4.5V22.5C41 34.8 32.8 43.2 22 48.2C11.2 43.2 3 34.8 3 22.5V4.5Z"
        fill={filled ? '#1E3A5F' : '#F8FAFC'}
        stroke={filled ? '#0F2947' : '#CBD5E1'}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Inner Heraldic Rim */}
      <path
        d="M5.6 5.4H38.4V22.2C38.4 32.8 31.4 40.3 22 45.0C12.6 40.3 5.6 32.8 5.6 22.2V5.4Z"
        fill={filled ? '#005587' : 'none'}
        stroke={filled ? '#93C5FD' : '#E2E8F0'}
        strokeOpacity={filled ? 0.55 : 0.9}
        strokeWidth="0.9"
      />

      {/* Heraldic Cross (Cambridge Arms) */}
      <path
        d="M18.6 5.4H25.4V19.2H38.4V25.8H25.4V43.4L22 45.0L18.6 43.4V25.8H5.6V19.2H18.6V5.4Z"
        fill={filled ? '#F8FAFC' : '#F1F5F9'}
        fillOpacity={filled ? 0.95 : 0.7}
      />

      {/* Ermine spots along the heraldic cross arms */}
      <g fill={filled ? '#1E3A5F' : '#CBD5E1'}>
        <circle cx="22" cy="10.2" r="1.15" />
        <circle cx="22" cy="14.5" r="1.05" />
        <circle cx="22" cy="33.5" r="1.15" />
        <circle cx="22" cy="38.2" r="1.05" />
        <circle cx="10.6" cy="22.5" r="1.1" />
        <circle cx="14.6" cy="22.5" r="1.0" />
        <circle cx="29.4" cy="22.5" r="1.0" />
        <circle cx="33.4" cy="22.5" r="1.1" />
      </g>

      {/* Four Heraldic Lions in the Quadrants (stylized gold passant crests) */}
      <g fill={filled ? '#FBBF24' : '#CBD5E1'} fillOpacity={filled ? 0.96 : 0.55}>
        {/* Top-Left Lion */}
        <path d="M8.5 11.2C9.5 9.8 11.7 9.6 13.4 10.1L15.4 9.5L15.8 11.4C14.7 12.1 14.3 13.3 15.1 14.8H13.3L12.6 13.4H10.6L9.8 14.8H8.2L9.2 12.6L8.5 11.2Z" />
        {/* Top-Right Lion */}
        <path d="M35.5 11.2C34.5 9.8 32.3 9.6 30.6 10.1L28.6 9.5L28.2 11.4C29.3 12.1 29.7 13.3 28.9 14.8H30.7L31.4 13.4H33.4L34.2 14.8H35.8L34.8 12.6L35.5 11.2Z" />
        {/* Bottom-Left Lion */}
        <path d="M9.6 30.0C10.8 28.9 12.8 28.7 14.6 29.2L15.9 28.8L16.1 30.7C15.1 31.3 14.9 32.5 15.5 33.9H13.8L13.1 32.6H11.4L10.8 33.9H9.3L10.1 31.6L9.6 30.0Z" />
        {/* Bottom-Right Lion */}
        <path d="M34.4 30.0C33.2 28.9 31.2 28.7 29.4 29.2L28.1 28.8L27.9 30.7C28.9 31.3 29.1 32.5 28.5 33.9H30.2L30.9 32.6H32.6L33.2 33.9H34.7L33.9 31.6L34.4 30.0Z" />
      </g>

      {/* Center Closed Book Emblem */}
      <rect
        x="17.8"
        y="18.6"
        width="8.4"
        height="7.8"
        rx="1.1"
        fill={filled ? '#B45309' : '#E2E8F0'}
        stroke={filled ? '#FDE68A' : '#CBD5E1'}
        strokeWidth="0.9"
      />
      <line
        x1="20"
        y1="18.8"
        x2="20"
        y2="26.2"
        stroke={filled ? '#FEF3C7' : '#CBD5E1'}
        strokeWidth="0.85"
      />
      <line
        x1="23.8"
        y1="20.6"
        x2="23.8"
        y2="24.4"
        stroke={filled ? '#FDE68A' : '#CBD5E1'}
        strokeWidth="0.85"
      />
    </svg>
  );
};

interface CambridgeShieldRowProps {
  count: number;
  max?: number;
  size?: number;
  interactive?: boolean;
  disabled?: boolean;
  label?: string;
  recentlyUpdated?: boolean;
  onSelect?: (shields: number) => void;
}

export const CambridgeShieldRow: React.FC<CambridgeShieldRowProps> = ({
  count,
  max = 5,
  size = 42,
  interactive = false,
  disabled = false,
  label = 'Shields',
  recentlyUpdated = false,
  onSelect,
}) => {
  const safeCount = Math.max(0, Math.min(max, Math.round(count)));

  return (
    <div
      className="inline-flex items-center gap-2 sm:gap-2.5"
      role={interactive ? 'radiogroup' : 'img'}
      aria-label={`${label}: ${safeCount} out of ${max} Cambridge shields`}
    >
      {Array.from({ length: max }).map((_, idx) => {
        const shieldNum = idx + 1;
        const isFilled = shieldNum <= safeCount;
        const isHighlighted = recentlyUpdated && isFilled && shieldNum === safeCount;

        if (interactive && onSelect) {
          return (
            <button
              key={shieldNum}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(shieldNum === safeCount ? Math.max(0, shieldNum - 1) : shieldNum)}
              title={`Set ${label} to ${shieldNum} shield${shieldNum === 1 ? '' : 's'}`}
              aria-label={`Set ${label} to ${shieldNum} out of ${max} shields`}
              aria-checked={shieldNum === safeCount}
              role="radio"
              className={`rounded-lg p-0.5 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005587] ${
                disabled
                  ? 'opacity-60 cursor-wait'
                  : 'cursor-pointer hover:scale-110 active:scale-95'
              }`}
            >
              <CambridgeShieldEmblem
                filled={isFilled}
                size={size}
                highlight={isHighlighted}
              />
            </button>
          );
        }

        return (
          <CambridgeShieldEmblem
            key={shieldNum}
            filled={isFilled}
            size={size}
            highlight={isHighlighted}
          />
        );
      })}
    </div>
  );
};
