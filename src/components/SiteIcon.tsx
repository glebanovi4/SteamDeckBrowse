import React from 'react';
import { Globe } from 'lucide-react';
import { SearchEngineId } from '../types/browser';
import { getInitials } from '../utils/url';

interface SiteIconProps {
  iconKey?: string;
  label?: string;
  accentHex?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const SiteIcon: React.FC<SiteIconProps> = ({
  iconKey = '',
  label = '',
  accentHex = '#00D4FF',
  size = 'md',
}) => {
  const iconClass =
    size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-9 w-9' : 'h-7 w-7';

  switch (iconKey.toLowerCase()) {
    case 'steamdeckbase':
      return (
        <svg viewBox="0 0 24 24" className={iconClass} fill="none" aria-hidden="true">
          <rect x="2" y="6" width="20" height="12" rx="5" fill="#0B132B" stroke="#00D4FF" strokeWidth="1.8" />
          <rect x="7.5" y="8.6" width="9" height="6.8" rx="1.2" fill="#3A86FF" fillOpacity="0.45" stroke="#00D4FF" strokeWidth="1.1" />
          <path d="M4.8 10.6v2.8M3.4 12h2.8" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="19" cy="11" r="0.9" fill="#00D4FF" />
          <circle cx="19" cy="13.2" r="0.9" fill="#FFFFFF" />
        </svg>
      );
    case 'steam':
      return (
        <svg viewBox="0 0 24 24" className={iconClass} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#171A21" stroke="#00D4FF" strokeWidth="1.5" />
          <circle cx="14.5" cy="9.2" r="3" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="14.5" cy="9.2" r="1.2" fill="#00D4FF" />
          <circle cx="9.2" cy="15" r="2.2" stroke="#FFFFFF" strokeWidth="1.4" />
          <path d="M10.8 13.7L12.7 11.4" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M2.6 11.7L7.2 14.3" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className={iconClass} fill="none" aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" rx="4" fill="#FF3B5C" />
          <path d="M10 9.2L15.6 12L10 14.8V9.2Z" fill="#FFFFFF" />
        </svg>
      );
    case 'steamdb':
      return (
        <svg viewBox="0 0 24 24" className={iconClass} fill="none" aria-hidden="true">
          <rect x="3" y="4" width="18" height="4.5" rx="1.5" fill="#00D4FF" />
          <rect x="3" y="9.75" width="18" height="4.5" rx="1.5" fill="#3A86FF" />
          <rect x="3" y="15.5" width="18" height="4.5" rx="1.5" fill="#00D4FF" fillOpacity="0.65" />
          <circle cx="7" cy="6.25" r="1" fill="#050811" />
          <circle cx="7" cy="12" r="1" fill="#050811" />
          <circle cx="7" cy="17.75" r="1" fill="#050811" />
        </svg>
      );
    case 'protondb':
      return (
        <svg viewBox="0 0 24 24" className={iconClass} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="3" fill="#00D4FF" />
          <ellipse cx="12" cy="12" rx="9" ry="4" stroke="#3A86FF" strokeWidth="1.8" />
          <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(60 12 12)" stroke="#00D4FF" strokeWidth="1.8" />
          <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-60 12 12)" stroke="#8ECAE6" strokeWidth="1.4" strokeOpacity="0.85" />
        </svg>
      );
    case 'reddit':
      return (
        <svg viewBox="0 0 24 24" className={iconClass} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#FF6B35" />
          <ellipse cx="12" cy="13.5" rx="5.5" ry="3.8" fill="#FFFFFF" />
          <circle cx="9.9" cy="13" r="0.95" fill="#FF6B35" />
          <circle cx="14.1" cy="13" r="0.95" fill="#FF6B35" />
          <path d="M9.8 15.3C10.5 16 13.5 16 14.2 15.3" stroke="#FF6B35" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M12 9.7L13.1 6.7L16 7.4" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16.5" cy="7.5" r="1.2" fill="#FFFFFF" />
        </svg>
      );
    case 'twitch':
      return (
        <svg viewBox="0 0 24 24" className={iconClass} fill="none" aria-hidden="true">
          <path d="M4.5 3H20V14.2L15.6 18.6H12L9.4 21V18.6H4.5V3Z" fill="#9D4EDD" />
          <path d="M6.7 5H18V13.2L14.8 16.4H11.1L8.9 18.6V16.4H6.7V5Z" fill="#0B132B" />
          <rect x="10.2" y="7.8" width="1.9" height="5" rx="0.6" fill="#FFFFFF" />
          <rect x="14.2" y="7.8" width="1.9" height="5" rx="0.6" fill="#FFFFFF" />
        </svg>
      );
    case 'rutracker':
      return (
        <svg viewBox="0 0 24 24" className={iconClass} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#1C2541" stroke="#2EC4B6" strokeWidth="1.8" />
          <text
            x="12"
            y="15.3"
            textAnchor="middle"
            fill="#2EC4B6"
            fontSize="8.8"
            fontWeight="700"
            fontFamily="Exo 2, sans-serif"
          >
            RT
          </text>
        </svg>
      );
    default: {
      if (label) {
        return (
          <span
            className="inline-flex items-center justify-center rounded-lg font-display font-semibold tracking-tight select-none"
            style={{
              width: size === 'sm' ? 18 : size === 'lg' ? 40 : 32,
              height: size === 'sm' ? 18 : size === 'lg' ? 40 : 32,
              fontSize: size === 'sm' ? 9 : size === 'lg' ? 15 : 12,
              backgroundColor: `${accentHex}24`,
              color: accentHex,
              border: `1px solid ${accentHex}44`,
            }}
          >
            {getInitials(label)}
          </span>
        );
      }
      return <Globe className={iconClass} style={{ color: accentHex }} aria-hidden="true" />;
    }
  }
};

export const SearchEngineMark: React.FC<{ engineId: SearchEngineId; className?: string }> = ({
  engineId,
  className = 'h-4 w-4',
}) => {
  switch (engineId) {
    case SearchEngineId.Google:
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M21 12.2c0-.7-.1-1.4-.2-2H12v3.9h5a4.3 4.3 0 01-1.9 2.8v2.3h3.1c1.8-1.7 2.8-4.1 2.8-7z" fill="#3A86FF" />
          <path d="M12 21.5c2.5 0 4.6-.8 6.2-2.3l-3.1-2.3c-.8.6-1.9.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H3.7v2.4A9.5 9.5 0 0012 21.5z" fill="#2EC4B6" />
          <path d="M6.9 14a5.6 5.6 0 010-3.7V7.9H3.7a9.5 9.5 0 000 8.5L6.9 14z" fill="#FFBE0B" />
          <path d="M12 6.5c1.4 0 2.6.5 3.6 1.4l2.7-2.7A9.4 9.4 0 0012 2.8a9.5 9.5 0 00-8.3 5.1L6.9 10.3C7.6 8.1 9.6 6.5 12 6.5z" fill="#FF595E" />
        </svg>
      );
    case SearchEngineId.Yandex:
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#FF3B30" />
          <path d="M14.2 6.2h-1.8c-2 0-3.3 1.1-3.3 3 0 1.4.7 2.3 1.9 2.9L8.4 17.8h2l2.4-5.2h1.4v5.2h1.9V6.2h-1.9zm0 4.8h-.9c-1.1 0-1.9-.6-1.9-1.8s.7-1.7 1.9-1.7h.9V11z" fill="#FFFFFF" />
        </svg>
      );
    case SearchEngineId.DuckDuckGo:
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#00D4FF" fillOpacity="0.2" stroke="#00D4FF" strokeWidth="1.6" />
          <circle cx="12" cy="10.2" r="3.6" fill="#F1F5F9" />
          <path d="M12 10.7L16.3 11.4L12 12.6Z" fill="#FF9F1C" />
          <circle cx="10.8" cy="9.6" r="0.7" fill="#050811" />
          <path d="M8.5 17.3c1-1.9 2.2-2.6 3.5-2.6s2.5.7 3.5 2.6" stroke="#00D4FF" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
};
