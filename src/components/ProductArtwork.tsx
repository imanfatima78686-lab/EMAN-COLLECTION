import React from 'react';
import { ArtworkKind } from '../data/catalog';

interface ProductArtworkProps {
  image?: string;
  artwork?: ArtworkKind;
  alt: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductArtworkProps> = ({
  image,
  artwork,
  alt,
  className = '',
}) => {
  if (image) {
    return (
      <img
        src={image}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`w-full h-full relative overflow-hidden flex items-center justify-center transition-transform duration-500 ease-out group-hover:scale-105 ${className}`}
    >
      {artwork === 'pearl-earrings' && (
        <div className="w-full h-full bg-gradient-to-br from-[#F4ECE3] via-[#EADFD3] to-[#DFCEBE] flex items-center justify-center p-6">
          <svg viewBox="0 0 240 240" className="w-full h-full drop-shadow-md">
            <defs>
              <radialGradient id="sapphireGrad" cx="35%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#3B5B9D" />
                <stop offset="60%" stopColor="#1A294B" />
                <stop offset="100%" stopColor="#0C1428" />
              </radialGradient>
              <radialGradient id="pearlGrad" cx="35%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="70%" stopColor="#F4EBE2" />
                <stop offset="100%" stopColor="#D6C4B2" />
              </radialGradient>
              <linearGradient id="goldRim" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#E6C98A" />
                <stop offset="50%" stopColor="#B88E4A" />
                <stop offset="100%" stopColor="#8B6830" />
              </linearGradient>
            </defs>
            {/* Left Earring */}
            <g transform="translate(54, 34)">
              <circle cx="34" cy="24" r="14" fill="url(#goldRim)" />
              <circle cx="34" cy="24" r="9" fill="url(#pearlGrad)" />
              <circle cx="34" cy="44" r="4" fill="url(#goldRim)" />
              <rect x="10" y="54" width="48" height="68" rx="8" fill="url(#goldRim)" />
              <rect x="16" y="60" width="36" height="56" rx="5" fill="url(#sapphireGrad)" />
              <path d="M22 68 L46 68 L42 108 L26 108 Z" fill="#4C74C9" opacity="0.32" />
              {[18, 28, 38, 48].map((x) => (
                <circle key={`t-${x}`} cx={x} cy="54" r="3" fill="#FFFDF9" />
              ))}
              {[18, 28, 38, 48].map((x) => (
                <circle key={`b-${x}`} cx={x} cy="122" r="3" fill="#FFFDF9" />
              ))}
              <circle cx="34" cy="134" r="7" fill="url(#pearlGrad)" stroke="#C9A86A" strokeWidth="1.5" />
            </g>
            {/* Right Earring */}
            <g transform="translate(118, 44)">
              <circle cx="34" cy="24" r="14" fill="url(#goldRim)" />
              <circle cx="34" cy="24" r="9" fill="url(#pearlGrad)" />
              <circle cx="34" cy="44" r="4" fill="url(#goldRim)" />
              <rect x="10" y="54" width="48" height="68" rx="8" fill="url(#goldRim)" />
              <rect x="16" y="60" width="36" height="56" rx="5" fill="url(#sapphireGrad)" />
              <path d="M22 68 L46 68 L42 108 L26 108 Z" fill="#4C74C9" opacity="0.32" />
              {[18, 28, 38, 48].map((x) => (
                <circle key={`tr-${x}`} cx={x} cy="54" r="3" fill="#FFFDF9" />
              ))}
              {[18, 28, 38, 48].map((x) => (
                <circle key={`br-${x}`} cx={x} cy="122" r="3" fill="#FFFDF9" />
              ))}
              <circle cx="34" cy="134" r="7" fill="url(#pearlGrad)" stroke="#C9A86A" strokeWidth="1.5" />
            </g>
          </svg>
        </div>
      )}

      {artwork === 'stone-bangles' && (
        <div className="w-full h-full bg-gradient-to-b from-[#DCE5E0] via-[#C6D5CD] to-[#AEBFB6] flex items-center justify-center p-6">
          <svg viewBox="0 0 240 240" className="w-full h-full drop-shadow-md">
            <defs>
              <linearGradient id="bangleGold" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#B88E4A" />
                <stop offset="50%" stopColor="#F3DFA8" />
                <stop offset="100%" stopColor="#9E7437" />
              </linearGradient>
            </defs>
            {[
              { y: 74, color: '#45A3B8', stones: true },
              { y: 92, color: '#E27D60', stones: false },
              { y: 110, color: '#C9A465', stones: true },
              { y: 128, color: '#C66B8A', stones: false },
              { y: 146, color: '#45A3B8', stones: true },
              { y: 164, color: '#9E7856', stones: true },
            ].map((b, idx) => (
              <g key={idx}>
                <ellipse
                  cx="120"
                  cy={b.y}
                  rx="68"
                  ry="16"
                  fill="none"
                  stroke={b.color}
                  strokeWidth="12"
                />
                <ellipse
                  cx="120"
                  cy={b.y - 2}
                  rx="68"
                  ry="16"
                  fill="none"
                  stroke="url(#bangleGold)"
                  strokeWidth="2.5"
                />
                {b.stones &&
                  [-44, -22, 0, 22, 44].map((dx) => (
                    <circle
                      key={dx}
                      cx={120 + dx}
                      cy={b.y + 13}
                      r="2.4"
                      fill="#FFFDF9"
                    />
                  ))}
              </g>
            ))}
          </svg>
        </div>
      )}

      {artwork === 'layered-chain' && (
        <div className="w-full h-full bg-gradient-to-br from-[#F2EFEA] via-[#E5E1DA] to-[#D6CFC5] flex items-center justify-center p-6">
          <svg viewBox="0 0 240 240" className="w-full h-full drop-shadow-sm">
            <defs>
              <linearGradient id="chainGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F0D796" />
                <stop offset="50%" stopColor="#C49A4E" />
                <stop offset="100%" stopColor="#8E692C" />
              </linearGradient>
            </defs>
            <path
              d="M52 24 C75 110, 165 110, 188 24"
              fill="none"
              stroke="url(#chainGold)"
              strokeWidth="4"
              strokeDasharray="9 3"
            />
            <path
              d="M42 24 C65 162, 175 162, 198 24"
              fill="none"
              stroke="url(#chainGold)"
              strokeWidth="2.5"
            />
            <circle cx="120" cy="140" r="22" fill="url(#chainGold)" />
            <circle cx="120" cy="140" r="16" fill="#E8C97E" stroke="#9D7636" strokeWidth="1.2" />
            <path
              d="M114 134 C118 128, 126 130, 126 138 C126 146, 114 148, 114 140"
              fill="none"
              stroke="#8B6528"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      )}

      {artwork === 'matte-lipstick' && (
        <div className="w-full h-full bg-gradient-to-br from-[#F9ECEC] via-[#F2DFDC] to-[#E6CEC9] flex items-center justify-center p-6">
          <svg viewBox="0 0 240 240" className="w-full h-full drop-shadow-md">
            <defs>
              <linearGradient id="roseCase" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#D6A99D" />
                <stop offset="50%" stopColor="#F5DCD5" />
                <stop offset="100%" stopColor="#B88376" />
              </linearGradient>
            </defs>
            {[
              { x: 52, h: 112, shade: '#C57B7B' },
              { x: 102, h: 96, shade: '#9C4852' },
              { x: 152, h: 120, shade: '#7E2E3B' },
            ].map((lip, idx) => (
              <g key={idx}>
                <path
                  d={`M${lip.x + 6} ${lip.h} L${lip.x + 30} ${lip.h - 14} L${lip.x + 30} ${lip.h + 26} L${lip.x + 6} ${lip.h + 26} Z`}
                  fill={lip.shade}
                />
                <rect
                  x={lip.x}
                  y={lip.h + 24}
                  width="36"
                  height="74"
                  rx="3"
                  fill="url(#roseCase)"
                />
                <rect
                  x={lip.x + 2}
                  y={lip.h + 44}
                  width="32"
                  height="6"
                  fill="#9E7856"
                  opacity="0.4"
                />
              </g>
            ))}
          </svg>
        </div>
      )}

      {artwork === 'bridal-clutch' && (
        <div className="w-full h-full bg-gradient-to-br from-[#F6EFE8] via-[#EBE0D5] to-[#DDD0C1] flex items-center justify-center p-6">
          <svg viewBox="0 0 240 240" className="w-full h-full drop-shadow-md">
            <defs>
              <linearGradient id="clutchSilk" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#EAD6BF" />
                <stop offset="100%" stopColor="#CBAF8F" />
              </linearGradient>
            </defs>
            <path d="M56 84 C65 40, 175 40, 184 84" fill="none" stroke="#B68F4A" strokeWidth="2.5" strokeDasharray="5 3" />
            <rect x="34" y="84" width="172" height="98" rx="10" fill="url(#clutchSilk)" stroke="#B6936B" strokeWidth="1.5" />
            <path d="M34 86 L120 144 L206 86" fill="#E1C7AB" stroke="#A6825A" strokeWidth="1.5" />
            <circle cx="120" cy="144" r="8" fill="#B88E4A" />
            <circle cx="120" cy="144" r="4" fill="#FFFDF9" />
            <path d="M74 102 Q120 120 166 102" fill="none" stroke="#9E7856" strokeWidth="1.2" strokeDasharray="3 4" />
          </svg>
        </div>
      )}

      {(artwork === 'undergarment-lace' || artwork === 'undergarment-cotton') && (
        <div className="w-full h-full bg-gradient-to-br from-[#FAF3F3] via-[#F4E4E4] to-[#EBD5D5] flex items-center justify-center p-6">
          <svg viewBox="0 0 240 240" className="w-full h-full drop-shadow-sm">
            <defs>
              <linearGradient id="laceRose" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#D6A4A8" />
                <stop offset="100%" stopColor="#A97077" />
              </linearGradient>
            </defs>
            {artwork === 'undergarment-lace' ? (
              <g>
                <path d="M68 50 L62 110 M172 50 L178 110" stroke="#9E7856" strokeWidth="3" strokeLinecap="round" />
                <path
                  d="M44 128 C44 92, 92 86, 114 122 L126 122 C148 86, 196 92, 196 128 C196 164, 146 172, 120 152 C94 172, 44 164, 44 128 Z"
                  fill="url(#laceRose)"
                />
                <circle cx="120" cy="136" r="4" fill="#FAF8F5" />
                <path d="M54 124 Q80 102 108 126 M132 126 Q160 102 186 124" fill="none" stroke="#FAF8F5" strokeWidth="1.5" strokeDasharray="2 3" />
              </g>
            ) : (
              <g>
                <path d="M76 48 L74 84 M164 48 L166 84" stroke="#B69582" strokeWidth="4" strokeLinecap="round" />
                <path
                  d="M68 82 Q120 104 172 82 L182 186 Q120 194 58 186 Z"
                  fill="#F6EAE6"
                  stroke="#C9ACA4"
                  strokeWidth="2"
                />
                <path d="M68 86 Q120 108 172 86" fill="none" stroke="#9E7856" strokeWidth="1.5" strokeDasharray="3 3" />
              </g>
            )}
          </svg>
        </div>
      )}
    </div>
  );
};
