import React, { useState, useEffect } from 'react';
import { Building2 } from 'lucide-react';

// Global in-memory caches for image loading state
const loadedImagesCache = new Set();
const failedImagesCache = new Set();

/**
 * CompanyLogo — enhanced with:
 *  - object-fit: contain (never stretches logos)
 *  - Smooth hover zoom (CSS transform scale on the img, not the container)
 *  - White background so dark/transparent logos remain visible
 *  - Monogram fallback with elegant color hash
 *  - In-memory cache to prevent flash-of-fallback on revisit
 */
export const CompanyLogo = ({
  src,
  name = 'Company',
  size = 'md', // 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  className = '',
  enableZoom = true,
}) => {
  const resolvedSrc = typeof src === 'string' && src.trim() ? src.trim() : null;

  const [imageError, setImageError] = useState(() =>
    resolvedSrc ? failedImagesCache.has(resolvedSrc) : true
  );
  const [loaded, setLoaded] = useState(() =>
    resolvedSrc ? loadedImagesCache.has(resolvedSrc) : false
  );

  useEffect(() => {
    if (!resolvedSrc) { setImageError(true); setLoaded(false); return; }
    if (failedImagesCache.has(resolvedSrc)) { setImageError(true); setLoaded(false); return; }
    if (loadedImagesCache.has(resolvedSrc)) { setImageError(false); setLoaded(true); return; }
    setImageError(false);
    setLoaded(false);
  }, [resolvedSrc]);

  const handleLoad = () => {
    if (resolvedSrc) loadedImagesCache.add(resolvedSrc);
    setLoaded(true);
    setImageError(false);
  };

  const handleError = () => {
    if (resolvedSrc) failedImagesCache.add(resolvedSrc);
    setImageError(true);
    setLoaded(false);
  };

  // Size map — logo-sm/md/lg/xl/2xl defined in CSS
  const sizeClass = {
    sm:  'logo-sm',
    md:  'logo-md',
    lg:  'logo-lg',
    xl:  'logo-xl',
    '2xl': 'logo-2xl',
  }[size] || 'logo-md';

  const getInitials = (str) => {
    if (!str) return 'C';
    const clean = str.replace(/\[.*?\]/g, '').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  // Hash-based color palette — professional, matches design system
  const getMonogramStyle = (str) => {
    const palettes = [
      { bg: '#eff6ff', color: '#1d4ed8' },
      { bg: '#f5f3ff', color: '#5b21b6' },
      { bg: '#f0fdf4', color: '#166534' },
      { bg: '#fff8f0', color: '#c2410c' },
      { bg: '#f0f9ff', color: '#0369a1' },
      { bg: '#fff7ed', color: '#9a3412' },
    ];
    let hash = 0;
    for (let i = 0; i < (str || '').length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return palettes[Math.abs(hash) % palettes.length];
  };

  const initials = getInitials(name);
  const mono = getMonogramStyle(name);

  const imgStyle = {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    objectPosition: 'center',
    padding: '12%',
    display: 'block',
    transition: enableZoom ? 'transform 0.28s cubic-bezier(0.16,1,0.3,1)' : 'none',
    opacity: loaded ? 1 : 0,
    transitionProperty: enableZoom ? 'transform, opacity' : 'opacity',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    // Sharp rendering
    imageRendering: 'auto',
  };

  const wrapStyle = {
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    border: '1px solid #eaecf0',
    boxShadow: '0 1px 3px rgb(13 31 60 / 0.06)',
    overflow: 'hidden',
    position: 'relative',
  };

  return (
    <div
      className={`company-logo-wrap ${sizeClass} ${className}`}
      style={wrapStyle}
      title={name}
      onMouseEnter={enableZoom ? (e) => {
        const img = e.currentTarget.querySelector('img');
        if (img) img.style.transform = 'scale(1.1)';
      } : undefined}
      onMouseLeave={enableZoom ? (e) => {
        const img = e.currentTarget.querySelector('img');
        if (img) img.style.transform = 'scale(1)';
      } : undefined}
    >
      {resolvedSrc && !imageError ? (
        <>
          <img
            src={resolvedSrc}
            alt={`${name} logo`}
            loading="lazy"
            decoding="async"
            onLoad={handleLoad}
            onError={handleError}
            style={imgStyle}
          />
          {/* Show monogram while image loads */}
          {!loaded && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.75em',
                letterSpacing: '0.03em',
                background: mono.bg,
                color: mono.color,
              }}
            >
              {initials}
            </div>
          )}
        </>
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.8em',
            letterSpacing: '0.03em',
            background: mono.bg,
            color: mono.color,
            borderRadius: 'inherit',
          }}
        >
          {initials}
        </div>
      )}
    </div>
  );
};

export default CompanyLogo;
