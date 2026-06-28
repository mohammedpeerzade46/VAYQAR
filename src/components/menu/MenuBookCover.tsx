"use client"

import { motion } from 'framer-motion'

interface MenuBookCoverProps {
  isMenuLight: boolean
  variant?: 'desktop' | 'mobile'
  onClick?: () => void
  showOpenButton?: boolean
  className?: string
}

export function MenuBookCover({
  isMenuLight,
  variant = 'desktop',
  onClick,
  showOpenButton = true,
  className = ''
}: MenuBookCoverProps) {
  const isMobile = variant === 'mobile'

  const borderStyles = isMobile
    ? isMenuLight
      ? 'menu-cover-light shadow-[6px_20px_50px_rgba(100,70,30,0.30)] border-[#C6A15B]/35'
      : 'menu-cover-dark shadow-[0_20px_50px_rgba(0,0,0,0.85)] border-[#2a2a2a]'
    : isMenuLight
      ? 'menu-cover-light shadow-[6px_22px_60px_-10px_rgba(100,70,30,0.40),inset_0_1px_2px_rgba(255,255,255,0.55),inset_0_-1px_3px_rgba(139,110,66,0.18)] border-[#C6A15B]/35'
      : 'menu-cover-dark shadow-[6px_30px_70px_-10px_rgba(0,0,0,0.9),inset_0_2px_4px_rgba(255,255,255,0.04),inset_0_-2px_4px_rgba(0,0,0,0.5)] border-[#2a2a2a]'

  const containerClasses = isMobile
    ? `w-[85vw] max-w-[290px] h-[400px] rounded-2xl relative cursor-pointer group flex flex-col justify-between p-6 sm:p-8 overflow-hidden border ${borderStyles} ${className}`
    : `w-[380px] h-[550px] rounded-r-2xl relative cursor-pointer group flex flex-col justify-between p-10 overflow-hidden border-y border-r ${borderStyles} ${className}`

  return (
    <motion.div
      onClick={onClick}
      className={containerClasses}
      style={{
        transformStyle: 'preserve-3d'
      }}
    >
      {/* Texture overlay */}
      {isMenuLight ? (
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/linen.png')] opacity-[0.18] mix-blend-multiply pointer-events-none" />
      ) : (
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/leather.png')] opacity-35 mix-blend-overlay pointer-events-none" />
      )}

      {/* Book Spine */}
      {!isMobile && (
        isMenuLight ? (
          <>
            <div className="absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-[#C6A15B]/18 via-[#D4C9B5]/08 to-transparent border-r border-[#C6A15B]/12" />
            <div className="absolute left-2.5 top-0 bottom-0 w-px bg-[#C6A15B]/10" />
          </>
        ) : (
          <>
            <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-black/90 via-[#222]/50 to-transparent border-r border-black/50" />
            <div className="absolute left-3 top-0 bottom-0 w-px bg-white/5" />
            <div className="absolute left-6 top-0 bottom-0 w-px bg-black/40" />
          </>
        )
      )}

      {/* Embossed inner borders */}
      {isMobile ? (
        <>
          <div className={`absolute inset-4 border rounded-xl pointer-events-none ${isMenuLight ? 'border-[#C6A15B]/22' : 'border-[#C6A15B]/30'}`} />
          <div className={`absolute inset-5.5 border rounded-lg pointer-events-none ${isMenuLight ? 'border-[#C6A15B]/10' : 'border-[#C6A15B]/10'}`} />
        </>
      ) : (
        <>
          <div className={`absolute inset-6 border rounded-xl pointer-events-none ${isMenuLight ? 'border-[#C6A15B]/22' : 'border-[#C6A15B]/30'}`} />
          <div className={`absolute inset-8 border rounded-lg pointer-events-none ${isMenuLight ? 'border-[#C6A15B]/10' : 'border-[#C6A15B]/10'}`} />
        </>
      )}

      {/* Corner Ornaments */}
      <div className={`absolute top-4 left-4 text-3xl menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/65'}`}>⚜</div>
      <div className={`absolute top-4 right-4 text-3xl menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/65'}`}>⚜</div>
      <div className={`absolute bottom-4 left-4 text-3xl menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/65'}`}>⚜</div>
      <div className={`absolute bottom-4 right-4 text-3xl menu-font-heading ${isMenuLight ? 'text-[#C6A15B]/45' : 'text-[#C6A15B]/65'}`}>⚜</div>

      {/* Emblem diamond */}
      <div className={`flex justify-center z-10 ${isMobile ? 'mt-4' : 'mt-8'}`}>
        <div className={`border flex items-center justify-center rounded-sm rotate-45 group-hover:scale-105 transition-all duration-500
          ${isMobile ? 'w-18 h-18' : 'w-24 h-24'}
          ${isMenuLight
            ? 'border-[#C6A15B]/45 bg-[rgba(198,161,91,0.08)] shadow-[inset_0_0_16px_rgba(198,161,91,0.1)]'
            : 'border-[#C6A15B]/40 bg-black/40 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]'
          }`}>
          <div className={`border flex items-center justify-center ${isMobile ? 'w-14 h-14' : 'w-20 h-20'} ${isMenuLight ? 'border-[#C6A15B]/22' : 'border-[#C6A15B]/18'}`}>
            <span className={`menu-font-heading tracking-widest font-light select-none -rotate-45 ${isMobile ? 'text-2xl' : 'text-4xl'} ${isMenuLight ? 'text-[#2A2118]' : 'text-[#C6A15B]'}`}>Z</span>
          </div>
        </div>
      </div>

      {/* Center Text */}
      <div className="text-center z-10 flex-1 flex flex-col justify-center mt-5">
        <h2 className={`menu-font-heading font-light uppercase ${isMobile ? 'text-2xl tracking-[0.25em]' : 'text-4xl tracking-[0.32em]'} ${isMenuLight ? 'text-[#2A2118]' : 'text-[#C6A15B]'}`}>
          VAYQAR
        </h2>
        <div className={`mx-auto mt-4 mb-3 h-px ${isMobile ? 'w-12' : 'w-16'} ${isMenuLight ? 'bg-[#C6A15B]/38' : 'bg-[#C6A15B]/45'}`} />
        <p className={`uppercase font-semibold menu-font-body tracking-[0.45em] ${isMobile ? 'text-[8px]' : 'text-[10px]'} ${isMenuLight ? 'text-[#C6A15B]' : 'text-[#C6A15B]/80'}`}>
          Fine Dining
        </p>
        <p className={`menu-font-heading italic tracking-wider mt-2 ${isMobile ? 'text-[7.5px]' : 'text-[8.5px]'} ${isMenuLight ? 'text-[#5A4A38]/50' : 'text-[#C6A15B]/38'}`}>
          Levant Culinary Heritage
        </p>
      </div>

      {/* Open Button */}
      {showOpenButton && (
        <div className="text-center z-10 pb-4">
          <button className={`border rounded-full font-semibold uppercase tracking-[0.3em] transition-all duration-300 menu-font-body cursor-pointer
            ${isMobile ? 'px-6 py-3 text-[9px]' : 'px-8 py-2.5 text-[10px]'}
            ${isMenuLight
              ? 'border-[#C6A15B]/45 text-[#2A2118] group-hover:bg-[rgba(198,161,91,0.12)] group-hover:border-[#C6A15B]/65'
              : 'border-[#C6A15B]/40 text-[#C6A15B] group-hover:bg-[rgba(198,161,91,0.08)] group-hover:border-[#C6A15B]/65'
            }`}>
            Open Menu
          </button>
          <p className={`uppercase tracking-widest mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 menu-font-heading italic
            ${isMobile ? 'text-[7.5px]' : 'text-[8.5px]'}
            ${isMenuLight ? 'text-[#5A4A38]/45' : 'text-[#C6A15B]/45'}`}>
            Click to Unfold
          </p>
        </div>
      )}

      {/* Ambient Hover Glow */}
      <div className={`absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700
        ${isMenuLight
          ? 'bg-gradient-to-tr from-transparent via-[rgba(198,161,91,0.06)] to-[rgba(245,239,230,0.18)]'
          : 'bg-gradient-to-tr from-transparent via-[rgba(198,161,91,0.08)] to-transparent'
        }`} />
    </motion.div>
  )
}
