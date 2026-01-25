import React, { useState, useEffect, useRef } from 'react';

interface AudioBalanceSliderProps {
  value: number;
  onChange: (value: number) => void;
  isRTL?: boolean;
}

export const AudioBalanceSlider = ({ value, onChange, isRTL = false }: AudioBalanceSliderProps) => {
  const [shift, setShift] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  
  const controlRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  // Calculate shift state based on value (between 35 and 65)
  useEffect(() => {
    const shouldShift = value > 35 && value < 65 ? 1 : 0;
    setShift(shouldShift);
  }, [value]);

  // Update CSS custom properties
  useEffect(() => {
    if (controlRef.current) {
      controlRef.current.style.setProperty('--value', value.toString());
    }
    if (trackRef.current) {
      trackRef.current.style.setProperty('--shift', shift.toString());
    }
    if (labelRef.current) {
      labelRef.current.style.setProperty('--shift', shift.toString());
    }
  }, [value, shift]);

  // Handle keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') {
        onChange(Math.max(0, value - 5));
        e.preventDefault();
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        onChange(Math.min(100, value + 5));
        e.preventDefault();
      } else if (e.key === ' ') {
        onChange(50);
        e.preventDefault();
      }
    };

    if (isFocused) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isFocused, value, onChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(parseInt(e.target.value));
  };

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);
  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => setIsHovered(false);

  // Dynamic styles using CSS variables and calculations
  const controlStyles = {
    '--value': value,
    '--shift': shift,
    containerType: 'inline-size' as const,
    '--speed': '0.65s',
    '--update': '0.1s',
    '--timing': 'linear(0, 0.5007 7.21%, 0.7803 12.29%, 0.8883 14.93%, 0.9724 17.63%, 1.0343 20.44%, 1.0754 23.44%, 1.0898 25.22%, 1.0984 27.11%, 1.1014 29.15%, 1.0989 31.4%, 1.0854 35.23%, 1.0196 48.86%, 1.0043 54.06%, 0.9956 59.6%, 0.9925 68.11%, 1)',
  };

  const trackStyles = {
    '--left-color': 'rgb(128 128 128 / 0.1)',
    '--right-color': 'rgb(128 128 128 / 0.1)',
    height: `calc(50% + (${shift} * 50%))`,
    transition: 'height var(--speed) var(--timing)',
  };

  const slideStyles = {
    transform: `translate(calc(50% - (${value} * 1cqi)), 0)`,
    transition: 'transform var(--update)',
  };

  const tooltipStyles = {
    transform: `translateY(calc(${shift} * 50%))`,
    transition: 'transform var(--speed) var(--timing)',
  };

  return (
    <div className="flex items-center justify-center w-full">
      <div className="text-center w-full">
        <div 
          ref={controlRef}
          className="relative grid place-items-center mx-auto w-full"
          style={controlStyles}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {/* Hidden range input */}
          <input
            id="track"
            type="range"
            min="0"
            max="100"
            dir="rtl"
            value={value}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className={`
              w-full h-[60px] opacity-0 z-20 relative
              outline-none cursor-grab active:cursor-grabbing
            `}
            style={{
              touchAction: 'none',
              WebkitAppearance: 'none',
              appearance: 'none',
            }}
          />
          
          {/* Tooltip with dynamic labels */}
          <div 
            ref={labelRef}
            aria-hidden="true" 
            className="absolute top-0 left-0 right-0 h-1/2 pointer-events-none text-sm"
            style={tooltipStyles}
          >
            {/* Left label (Stadium/Mal'ab) - Visible when slider goes Left (Value increases) */}
            <div 
              className="absolute top-1/2 left-2 -translate-y-1/2 font-bold text-current font-sans"
              style={{
                fontVariant: 'tabular-nums',
              }}
            >
               {value} <span className="opacity-50 text-xs mr-1">الملعب</span>
            </div>
            
            {/* Right label (Commentator/Mu'alliq) - Visible when slider goes Right (Value decreases) */}
            <div 
              className="absolute top-1/2 right-2 -translate-y-1/2 font-bold text-current font-sans"
              style={{
                fontVariant: 'tabular-nums',
              }}
            >
              <span className="opacity-50 text-xs ml-1">المعلق</span> {100 - value}
            </div>
          </div>
          
          <label htmlFor="track" className="sr-only">
            Audio Balance
          </label>
          
          {/* Track container */}
          <div 
            ref={trackRef}
            className="absolute bottom-0 w-full pointer-events-none z-0 rounded-md"
            style={{
              ...trackStyles,
              clipPath: 'inset(0 -0.25rem 0 -0.25rem round 6px)',
            }}
          >
            <div 
              className="h-full w-full relative"
              style={slideStyles}
            >
              {/* Left fill */}
              <div 
                className="absolute w-full h-full rounded-md"
                style={{
                  background: 'var(--left-color)',
                  right: 'calc(50% + 0.5rem)',
                }}
              />
              
              {/* Center indicator */}
              <div 
                className={`
                  absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                  h-3/4 w-1 rounded-sm z-20 transition-opacity duration-200
                  ${isHovered ? 'opacity-100' : 'opacity-30'}
                  bg-white
                `}
              />
              
              {/* Right fill */}
              <div 
                className="absolute w-full h-full rounded-md"
                style={{
                  background: 'var(--right-color)',
                  left: 'calc(50% + 0.5rem)',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Custom CSS for properties that can't be done with Tailwind */}
      <style jsx>{`
        @property --value {
          initial-value: 0;
          syntax: '<integer>';
          inherits: true;
        }

        @property --shift {
          initial-value: 0;
          inherits: true;
          syntax: '<integer>';
        }

        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          height: 60px;
          width: 40px;
          margin-top: 0;
          cursor: grab;
          background: transparent;
        }

        input[type="range"]:active::-webkit-slider-thumb {
          cursor: grabbing;
        }

        input[type="range"]::-webkit-slider-runnable-track {
          -webkit-appearance: none;
          height: 60px;
          margin-top: 0;
        }

        input[type="range"]::-moz-range-track {
          height: 60px;
          margin-top: 0;
          background: transparent;
        }

        input[type="range"]::-moz-range-thumb {
          height: 60px;
          width: 40px;
          border: none;
          background: transparent;
          cursor: grab;
        }

        input[type="range"]:active::-moz-range-thumb {
          cursor: grabbing;
        }

        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border-width: 0;
        }
      `}</style>
    </div>
  );
};