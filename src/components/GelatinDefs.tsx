import React, { useMemo } from 'react';

interface GelatinDefsProps {
  clarity: 'crystal' | 'jelly' | 'ultra' | 'silk';
}

export const GelatinDefs: React.FC<GelatinDefsProps> = ({ clarity }) => {
  const displacementScale =
    clarity === 'crystal' ? 14 : clarity === 'ultra' ? 24 : clarity === 'jelly' ? 18 : 10;
  const blurStd =
    clarity === 'crystal' ? 0.5 : clarity === 'ultra' ? 1.8 : clarity === 'jelly' ? 1.3 : 3.2;

  const mapUrl = useMemo(() => {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
        <defs>
          <linearGradient id="gx" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="rgb(240,128,128)"/>
            <stop offset="16%" stop-color="rgb(128,128,128)"/>
            <stop offset="84%" stop-color="rgb(128,128,128)"/>
            <stop offset="100%" stop-color="rgb(16,128,128)"/>
          </linearGradient>
          <linearGradient id="gy" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="rgb(128,240,128)"/>
            <stop offset="16%" stop-color="rgb(128,128,128)"/>
            <stop offset="84%" stop-color="rgb(128,128,128)"/>
            <stop offset="100%" stop-color="rgb(128,16,128)"/>
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="rgb(128,128,128)"/>
        <rect width="200" height="200" fill="url(#gx)" opacity="0.72"/>
        <rect width="200" height="200" fill="url(#gy)" opacity="0.52"/>
      </svg>
    `.trim();
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }, []);

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      width="0"
      height="0"
    >
      <defs>
        <filter
          id="gelatin-refract"
          x="-8%"
          y="-8%"
          width="116%"
          height="116%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={mapUrl}
            x="0"
            y="0"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="dispMap"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="dispMap"
            scale={displacementScale}
            xChannelSelector="R"
            yChannelSelector="G"
            result="refracted"
          />
          <feGaussianBlur in="refracted" stdDeviation={blurStd} result="softened" />
        </filter>

        <filter id="gelatin-gooey">
          <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>
    </svg>
  );
};
