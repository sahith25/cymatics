/**
 * Color Theme Presets for Chladni Cymatics Engine
 */

export const THEMES = {
  cosmicGold: {
    id: 'cosmicGold',
    name: 'Cosmic Gold',
    bg: [0.035, 0.039, 0.058, 1.0],         // Dark navy/black
    colorPrimary: [0.98, 0.75, 0.14, 0.95],   // Luminescent Gold
    colorSecondary: [0.95, 0.35, 0.05, 0.8],  // Solar Ember
    glow: 0.7,
    motionBlur: 0.25,
    previewColor: 'from-amber-400 to-yellow-600'
  },
  cyberElectric: {
    id: 'cyberElectric',
    name: 'Cyber Electric',
    bg: [0.04, 0.03, 0.09, 1.0],            // Deep indigo
    colorPrimary: [0.0, 0.95, 1.0, 0.95],     // Glowing Cyan
    colorSecondary: [0.61, 0.0, 1.0, 0.85],   // Neon Violet
    glow: 0.85,
    motionBlur: 0.2,
    previewColor: 'from-cyan-400 to-fuchsia-600'
  },
  bioluminescentNeon: {
    id: 'bioluminescentNeon',
    name: 'Bioluminescent Neon',
    bg: [0.02, 0.05, 0.03, 1.0],            // Dark abyss green
    colorPrimary: [0.2, 1.0, 0.4, 0.95],     // Toxic Green
    colorSecondary: [1.0, 0.0, 0.5, 0.85],   // Neon Pink
    glow: 0.9,
    motionBlur: 0.15,
    previewColor: 'from-green-400 to-pink-500'
  },
  monochromaticSand: {
    id: 'monochromaticSand',
    name: 'Monochromatic Sand',
    bg: [0.92, 0.93, 0.95, 1.0],            // Off-white / light plate
    colorPrimary: [0.1, 0.12, 0.15, 0.9],    // Charcoal Black sand
    colorSecondary: [0.3, 0.35, 0.4, 0.7],   // Slate Grey
    glow: 0.0,
    motionBlur: 0.4,
    previewColor: 'from-slate-700 to-slate-900'
  },
  deepOcean: {
    id: 'deepOcean',
    name: 'Deep Ocean',
    bg: [0.02, 0.06, 0.12, 1.0],            // Deep oceanic abyss
    colorPrimary: [0.1, 0.85, 0.95, 0.95],   // Aquamarine
    colorSecondary: [0.05, 0.4, 0.7, 0.8],   // Bioluminescent Blue
    glow: 0.65,
    motionBlur: 0.25,
    previewColor: 'from-teal-400 to-blue-600'
  }
};
