export type Theme = 'dark' | 'light' | 'system';

const CSS_VARIABLES = {
  dark: {
    '--bg-primary': '#07070f',
    '--bg-card': '#0e0e18',
    '--bg-secondary': '#1a1a28',
    '--text-primary': '#e0e0f0',
    '--text-secondary': '#9090b0',
    '--text-muted': '#555770',
    '--border-subtle': '#ffffff0f',
    '--border-strong': '#ffffff1a',
    '--shadow-sm': '0 1px 2px 0 #00000030',
    '--shadow-md': '0 4px 6px -1px #00000040',
  },
  light: {
    '--bg-primary': '#f8f9fa',
    '--bg-card': '#ffffff',
    '--bg-secondary': '#f0f1f5',
    '--text-primary': '#1a1a2e',
    '--text-secondary': '#555770',
    '--text-muted': '#8888a0',
    '--border-subtle': '#0000000f',
    '--border-strong': '#0000001a',
    '--shadow-sm': '0 1px 2px 0 #00000010',
    '--shadow-md': '0 4px 6px -1px #00000015',
  },
};

function hexToHSL(hex: string): { h: number; s: number; l: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 0, s: 0, l: 0 };

  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToHex(h: number, s: number, l: number): string {
  h /= 360;
  s /= 100;
  l /= 100;

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  const toHex = (x: number) => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function adjustColorForTheme(hex: string, theme: 'dark' | 'light'): string {
  const hsl = hexToHSL(hex);
  
  if (theme === 'light') {
    // Darken colors for light mode to maintain contrast
    const newLightness = Math.max(25, hsl.l - 15);
    return hslToHex(hsl.h, hsl.s, newLightness);
  }
  
  // For dark mode, keep original or slightly brighten
  return hex;
}

export function applyTheme(theme: Theme): void {
  const html = document.documentElement;
  const root = getComputedStyle(document.documentElement);
  
  let effectiveTheme: 'dark' | 'light';
  
  if (theme === 'system') {
    effectiveTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } else {
    effectiveTheme = theme;
  }

  // Set data attribute for CSS selectors
  html.setAttribute('data-theme', effectiveTheme);

  // Apply CSS variables
  const variables = CSS_VARIABLES[effectiveTheme];
  for (const [key, value] of Object.entries(variables)) {
    root.setProperty(key, value);
  }

  // Adjust model colors
  const modelColors = {
    '--color-qwen': adjustColorForTheme('#00d4aa', effectiveTheme),
    '--color-claude': adjustColorForTheme('#cc785c', effectiveTheme),
    '--color-chatgpt': adjustColorForTheme('#74aa9c', effectiveTheme),
    '--color-kimi': adjustColorForTheme('#7c6fff', effectiveTheme),
    '--color-glm': adjustColorForTheme('#f5a623', effectiveTheme),
    '--color-gemini': adjustColorForTheme('#4285f4', effectiveTheme),
    '--color-gemma': adjustColorForTheme('#34a853', effectiveTheme),
    '--color-deepseek': adjustColorForTheme('#e8445a', effectiveTheme),
    '--color-generic': adjustColorForTheme('#a0a0c0', effectiveTheme),
  };

  for (const [key, value] of Object.entries(modelColors)) {
    root.setProperty(key, value);
  }
}

export function getSystemTheme(): 'dark' | 'light' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
