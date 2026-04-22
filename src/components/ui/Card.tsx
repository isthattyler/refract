import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  accentColor?: string;
  style?: React.CSSProperties;
}

export function Card({ children, className = '', accentColor, style }: CardProps) {
  const borderStyle = accentColor 
    ? { borderColor: `${accentColor}33` }
    : {};

  return (
    <div
      className={`bg-bg-card border rounded-xl overflow-hidden transition-all duration-200 ${className}`}
      style={{ ...borderStyle, ...style }}
      onMouseEnter={(e) => {
        if (accentColor) {
          e.currentTarget.style.borderColor = `${accentColor}77`;
        }
      }}
      onMouseLeave={(e) => {
        if (accentColor) {
          e.currentTarget.style.borderColor = `${accentColor}33`;
        }
      }}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', accentColor }: CardProps) {
  const bgStyle = accentColor 
    ? { backgroundColor: `${accentColor}0a` }
    : {};
  const borderStyle = accentColor
    ? { borderBottomColor: `${accentColor}22` }
    : {};

  return (
    <div 
      className={`px-4 py-3 ${className}`}
      style={{ ...bgStyle, ...borderStyle }}
    >
      {children}
    </div>
  );
}

export function CardContent({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`px-4 py-3 ${className}`}>
      {children}
    </div>
  );
}
