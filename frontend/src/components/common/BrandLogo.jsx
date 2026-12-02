import React from 'react'

export const BrandLogo = ({
  size = 36,
  showText = true,
  subtitle = 'AI TASK GEN',
  className = ''
}) => {
  return (
    <div className={`brand-logo-component ${className}`} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <div
        className="brand-logo-icon-wrap"
        style={{
          width: size,
          height: size,
          minWidth: size,
          minHeight: size,
          borderRadius: Math.max(8, Math.round(size * 0.26)),
          background: 'linear-gradient(135deg, #18181b 0%, #09090b 100%)',
          border: '1px solid rgba(249, 115, 22, 0.5)',
          boxShadow: '0 0 18px rgba(249, 115, 22, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Subtle orange corner ambient glow */}
        <div
          style={{
            position: 'absolute',
            top: '-30%',
            right: '-30%',
            width: '80%',
            height: '80%',
            background: 'radial-gradient(circle, rgba(249,115,22,0.45) 0%, transparent 70%)',
            pointerEvents: 'none'
          }}
        />

        {/* Vector SVG: Stylized AI Task Nexus / Lightning Node */}
        <svg
          width={Math.round(size * 0.62)}
          height={Math.round(size * 0.62)}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="brandOrangeGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ff8a3d" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
            <linearGradient id="brandSparkGrad" x1="12" y1="3" x2="19" y2="10" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#ffedd5" />
            </linearGradient>
          </defs>

          {/* Hexagon/Prism Task Chamber */}
          <path
            d="M12 2.5L20.5 7.4V16.6L12 21.5L3.5 16.6V7.4L12 2.5Z"
            stroke="url(#brandOrangeGrad)"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Dynamic Checkmark & Energy Ray */}
          <path
            d="M7.5 12L10.5 15L16.5 9"
            stroke="url(#brandOrangeGrad)"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* AI Spark Star at Top Corner */}
          <circle cx="17.5" cy="6.5" r="1.5" fill="url(#brandSparkGrad)" />
        </svg>
      </div>

      {showText && (
        <div className="brand-logo-text-block" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span
              style={{
                fontSize: Math.max(16, Math.round(size * 0.48)),
                fontWeight: 800,
                color: '#fafafa',
                letterSpacing: '-0.03em',
                lineHeight: 1.15
              }}
            >
              Task<span style={{ color: '#f97316' }}>Flow</span>
            </span>
            <span
              style={{
                fontSize: '9px',
                fontWeight: 800,
                letterSpacing: '0.08em',
                background: 'rgba(249, 115, 22, 0.15)',
                color: '#f97316',
                border: '1px solid rgba(249, 115, 22, 0.35)',
                padding: '1px 5px',
                borderRadius: '4px',
                lineHeight: '1.2'
              }}
            >
              AI
            </span>
          </div>

          {subtitle && (
            <span
              style={{
                fontSize: '9px',
                fontWeight: 700,
                color: '#71717a',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                marginTop: '1px'
              }}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export default BrandLogo
