import { useEffect, useId, useMemo, useRef, useState } from 'react';

interface LiquidGlassSurfaceProps {
  className?: string;
  frost?: number;
  saturation?: number;
  distortionScale?: number;
}

export const LiquidGlassSurface = ({
  className = '',
  frost = 0.2,
  saturation = 1,
  distortionScale = -180,
}: LiquidGlassSurfaceProps) => {
  const rawId = useId();
  const safeId = rawId.replace(/:/g, '');
  const filterId = `glass-filter-${safeId}`;
  const redGradId = `red-grad-${safeId}`;
  const blueGradId = `blue-grad-${safeId}`;
  const softFilterId = `soft-${safeId}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 480, h: 44 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize((prev) =>
          Math.abs(prev.w - rect.width) > 0.5 || Math.abs(prev.h - rect.height) > 0.5
            ? { w: rect.width, h: rect.height }
            : prev,
        );
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const mapHref = useMemo(() => {
    const w = Math.max(24, size.w);
    const h = Math.max(24, size.h);
    const rx = Math.min(h / 2, 22);
    const edge = Math.max(1.25, Math.min(w, h) * 0.035);
    const innerW = Math.max(4, w - edge * 2);
    const innerH = Math.max(4, h - edge * 2);

    const svg = `
      <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${redGradId}" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="red"/>
          </linearGradient>
          <linearGradient id="${blueGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="blue"/>
          </linearGradient>
          <filter id="${softFilterId}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <rect x="0" y="0" width="${w}" height="${h}" fill="black"></rect>
        <rect x="0" y="0" width="${w}" height="${h}" rx="${rx}" fill="url(#${redGradId})" />
        <rect x="0" y="0" width="${w}" height="${h}" rx="${rx}" fill="url(#${blueGradId})" style="mix-blend-mode: difference" />
        <rect x="${edge}" y="${edge}" width="${innerW}" height="${innerH}" rx="${rx}" fill="hsl(0 0% 50% / 0.93)" filter="url(#${softFilterId})" />
      </svg>
    `;

    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }, [size.w, size.h, redGradId, blueGradId, softFilterId]);

  const greenScale = distortionScale + 10;
  const blueScale = distortionScale + 20;

  return (
    <span aria-hidden="true" className={`top-glass ${className}`}>
      <div
        ref={containerRef}
        className="glass-surface glass-surface--svg"
        style={
          {
            width: '100%',
            height: '100%',
            borderRadius: '9999px',
            '--glass-frost': frost,
            '--glass-saturation': saturation,
            '--filter-id': `url(#${filterId})`,
          } as React.CSSProperties
        }
      >
        <svg className="glass-surface__filter" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter
              id={filterId}
              colorInterpolationFilters="sRGB"
              x="0%"
              y="0%"
              width="100%"
              height="100%"
            >
              <feImage
                x="0"
                y="0"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="map"
                href={mapHref}
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                result="dispRed"
                scale={distortionScale}
                xChannelSelector="R"
                yChannelSelector="G"
              />
              <feColorMatrix
                in="dispRed"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="red"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                result="dispGreen"
                scale={greenScale}
                xChannelSelector="R"
                yChannelSelector="G"
              />
              <feColorMatrix
                in="dispGreen"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="green"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                result="dispBlue"
                scale={blueScale}
                xChannelSelector="R"
                yChannelSelector="G"
              />
              <feColorMatrix
                in="dispBlue"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="blue"
              />
              <feBlend in="red" in2="green" mode="screen" result="rg" />
              <feBlend in="rg" in2="blue" mode="screen" result="output" />
              <feGaussianBlur in="output" stdDeviation="0.5" />
            </filter>
          </defs>
        </svg>
        <div className="glass-surface__content" />
      </div>
    </span>
  );
};
