export const getAverageColor = (imageUrl: string): Promise<[number, number, number] | null> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(null);
      
      canvas.width = 64; // Scale down for performance
      canvas.height = 64;
      ctx.drawImage(img, 0, 0, 64, 64);
      
      try {
        const data = ctx.getImageData(0, 0, 64, 64).data;
        let r = 0, g = 0, b = 0, count = 0;
        
        for (let i = 0; i < data.length; i += 4) {
          // Skip highly transparent pixels
          if (data[i + 3] < 128) continue;
          
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count++;
        }
        
        if (count === 0) return resolve(null);
        
        r = Math.floor(r / count);
        g = Math.floor(g / count);
        b = Math.floor(b / count);
        
        resolve([r, g, b]);
      } catch (e) {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
};

const getReadableAccentHsl = (
  rgb: [number, number, number] | null,
): { h: number; s: number; l: number } | null => {
  if (!rgb) return null;

  const r = rgb[0] / 255;
  const g = rgb[1] / 255;
  const b = rgb[2] / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  if (delta < 0.025) {
    return null;
  }

  let hue = 0;
  if (max === r) {
    hue = ((g - b) / delta) % 6;
  } else if (max === g) {
    hue = (b - r) / delta + 2;
  } else {
    hue = (r - g) / delta + 4;
  }
  hue = Math.round(hue * 60);
  if (hue < 0) hue += 360;

  const l = (max + min) / 2;
  const s = delta / (1 - Math.abs(2 * l - 1));

  return {
    h: hue,
    s: Math.round(Math.min(62, Math.max(42, s * 135))),
    l: Math.round(Math.min(78, Math.max(71, l * 100))),
  };
};

export const getReadableAccentColor = (
  rgb: [number, number, number] | null,
  fallback: string = '#e0b386',
): string => {
  const hsl = getReadableAccentHsl(rgb);
  if (!hsl) return fallback;
  return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
};

export const getReadableAccentHex = (
  rgb: [number, number, number] | null,
  fallback: string = 'e0b386',
): string => {
  const hsl = getReadableAccentHsl(rgb);
  if (!hsl) return fallback.replace(/^#/, '');

  const s = hsl.s / 100;
  const l = hsl.l / 100;
  const k = (n: number) => (n + hsl.h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) =>
    Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))))
      .toString(16)
      .padStart(2, '0');

  return `${f(0)}${f(8)}${f(4)}`;
};
