// Minimal color palette - pen and paper aesthetic
const accentLight = "#5B7C99"; // Muted blue, ink-like
const accentDark = "#7A9FBF"; // Slightly brighter for dark mode

export default {
  light: {
    // Text colors
    text: "#1A1A1A", // Near-black
    textSecondary: "#666666", // Charcoal

    // Background colors
    background: "#F8F8F6", // Off-white, paper-like
    cardSurface: "#FFFFFF", // Pure white for cards

    // Accent & interactive
    tint: accentLight,
    accent: accentLight,

    // Borders
    border: "#E8E8E8", // Very subtle, light gray

    // Tab bar
    tabIconDefault: "#ABABAB",
    tabIconSelected: accentLight,
  },
  dark: {
    // Text colors
    text: "#F8F8F6", // Off-white
    textSecondary: "#ABABAB", // Medium gray

    // Background colors
    background: "#1C1C1E", // Deep charcoal, not pure black
    cardSurface: "#2C2C2E", // Dark gray for cards

    // Accent & interactive
    tint: accentDark,
    accent: accentDark,

    // Borders
    border: "#3A3A3C", // Subtle border

    // Tab bar
    tabIconDefault: "#666666",
    tabIconSelected: accentDark,
  },
};
