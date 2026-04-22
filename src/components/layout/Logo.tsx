import { useAppStore } from '@/stores/app-store';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

export function Logo({ size = 'md', animated = true }: LogoProps) {
  const isGenerating = useAppStore((state) => state.isGenerating);

  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
  };

  const generatingClass = animated && isGenerating ? 'generating' : '';

  return (
    <div
      className={`${sizeClasses[size]} relative ${generatingClass}`}
      aria-label="PromptForge"
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <defs>
          {/* Prism gradient: ember to amethyst */}
          <linearGradient id="prism-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#cc785c" />
            <stop offset="100%" stopColor="#7c6fff" />
          </linearGradient>

          {/* Beam gradient: warm to cool */}
          <linearGradient id="beam-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f5a623" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#7c6fff" stopOpacity="0.6" />
          </linearGradient>

          {/* Glow filter for generating state */}
          <filter id="beam-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Input beam (entering from top) */}
        <line
          className="beam-input"
          x1="24"
          y1="2"
          x2="24"
          y2="12"
          stroke="url(#beam-gradient)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.6"
        />

        {/* Hexagonal prism body */}
        <path
          className="prism-body"
          d="M24 6 L38 14 L38 34 L24 42 L10 34 L10 14 Z"
          stroke="url(#prism-gradient)"
          strokeWidth="1.5"
          fill="url(#prism-gradient)"
          fillOpacity="0.15"
          strokeLinejoin="round"
        />

        {/* Prism facets (internal lines for depth) */}
        <line
          x1="24"
          y1="6"
          x2="24"
          y2="42"
          stroke="url(#prism-gradient)"
          strokeWidth="0.75"
          opacity="0.4"
        />
        <line
          x1="10"
          y1="14"
          x2="24"
          y2="22"
          stroke="url(#prism-gradient)"
          strokeWidth="0.75"
          opacity="0.3"
        />
        <line
          x1="38"
          y1="14"
          x2="24"
          y2="22"
          stroke="url(#prism-gradient)"
          strokeWidth="0.75"
          opacity="0.3"
        />

        {/* Three output beams (diverging from bottom) */}
        <g className="beams-output" filter="url(#beam-glow)">
          {/* Left beam */}
          <line
            className="beam-output beam-left"
            x1="24"
            y1="36"
            x2="10"
            y2="47"
            stroke="url(#beam-gradient)"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Center beam */}
          <line
            className="beam-output beam-center"
            x1="24"
            y1="36"
            x2="24"
            y2="48"
            stroke="url(#beam-gradient)"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Right beam */}
          <line
            className="beam-output beam-right"
            x1="24"
            y1="36"
            x2="38"
            y2="47"
            stroke="url(#beam-gradient)"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>

        {/* Beam endpoint dots */}
        <circle cx="10" cy="47" r="1.5" fill="#f5a623" className="beam-dot beam-dot-left" opacity="0.9" />
        <circle cx="24" cy="48" r="1.5" fill="#7c6fff" className="beam-dot beam-dot-center" opacity="0.9" />
        <circle cx="38" cy="47" r="1.5" fill="#00d4aa" className="beam-dot beam-dot-right" opacity="0.9" />
      </svg>

      {/* CSS for animations */}
      <style>{`
        .generating .beam-output {
          animation: beamPulse 1.2s ease-in-out infinite;
        }

        .generating .beam-left {
          animation-delay: 0s;
        }

        .generating .beam-center {
          animation-delay: 0.15s;
        }

        .generating .beam-right {
          animation-delay: 0.3s;
        }

        .generating .beam-dot {
          animation: dotGlow 1.2s ease-in-out infinite;
        }

        .generating .beam-dot-left {
          animation-delay: 0s;
        }

        .generating .beam-dot-center {
          animation-delay: 0.15s;
        }

        .generating .beam-dot-right {
          animation-delay: 0.3s;
        }

        .generating .beam-input {
          animation: inputPulse 1.2s ease-in-out infinite;
        }

        @keyframes beamPulse {
          0%, 100% {
            opacity: 0.4;
            stroke-width: 1.5;
          }
          50% {
            opacity: 1;
            stroke-width: 2;
          }
        }

        @keyframes dotGlow {
          0%, 100% {
            opacity: 0.5;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.3);
          }
        }

        @keyframes inputPulse {
          0%, 100% {
            opacity: 0.4;
          }
          50% {
            opacity: 0.9;
          }
        }

        /* Smooth transition for non-generating state */}
        .beam-output,
        .beam-dot,
        .beam-input {
          transition: opacity 0.3s ease, stroke-width 0.3s ease;
        }
      `}</style>
    </div>
  );
}
