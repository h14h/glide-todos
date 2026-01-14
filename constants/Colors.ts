// Minimal color palette - pen and paper aesthetic with thoughtful accents
const accentLight = "#4A6B82"; // Deepened ink-blue for better contrast
const accentDark = "#8FB4D4"; // Brighter blue for dark mode visibility
const accentLightPressed = "#3A5A70"; // Darker pressed state
const accentDarkPressed = "#7AA3C4"; // Darker pressed state for dark mode

// Semantic feedback colors
const successLight = "#5B8A72"; // Muted green, like aged ink
const successDark = "#7AB896"; // Brighter for dark mode
const skipLight = "#9A8B7A"; // Warm taupe for skip/resistance
const skipDark = "#B8A898"; // Lighter for dark mode

export default {
  light: {
    // Text colors
    text: "#1A1A1A", // Near-black
    textSecondary: "#666666", // Charcoal
    textTertiary: "#999999", // Lighter gray for hints

    // Background colors
    background: "#F5F4F0", // Warmer off-white, more paper-like
    backgroundSubtle: "#EBE9E4", // Subtle differentiation for sections
    cardSurface: "#FFFFFF", // Pure white for cards
    cardSurfaceElevated: "#FAFAF8", // Slightly warmer for elevated cards

    // Accent & interactive
    tint: accentLight,
    accent: accentLight,
    accentPressed: accentLightPressed,
    accentSubtle: "#E8EEF2", // Very light accent for backgrounds

    // Semantic states
    success: successLight,
    successSubtle: "#E8F0EC", // Light success background
    skip: skipLight,
    skipSubtle: "#F2EFEB", // Light skip background

    // Borders
    border: "#E0DED9", // Warmer gray
    borderStrong: "#C9C6C0", // More prominent border

    // Tab bar
    tabIconDefault: "#ABABAB",
    tabIconSelected: accentLight,

    // Overlays
    backdrop: "rgba(26, 26, 26, 0.6)",
    cardOverlay: "rgba(255, 255, 255, 0.9)",
  },
  dark: {
    // Text colors
    text: "#F5F4F0", // Warm off-white
    textSecondary: "#A8A8A8", // Slightly warmer gray
    textTertiary: "#707070", // Dimmer for hints

    // Background colors
    background: "#18181A", // Slightly warmer dark
    backgroundSubtle: "#1E1E20", // Subtle differentiation
    cardSurface: "#28282A", // Warmer dark gray
    cardSurfaceElevated: "#323234", // Elevated card surface

    // Accent & interactive
    tint: accentDark,
    accent: accentDark,
    accentPressed: accentDarkPressed,
    accentSubtle: "#2A3540", // Dark accent background

    // Semantic states
    success: successDark,
    successSubtle: "#1E2A24", // Dark success background
    skip: skipDark,
    skipSubtle: "#2A2622", // Dark skip background

    // Borders
    border: "#3A3A3C", // Subtle border
    borderStrong: "#4A4A4C", // More prominent

    // Tab bar
    tabIconDefault: "#666666",
    tabIconSelected: accentDark,

    // Overlays
    backdrop: "rgba(0, 0, 0, 0.75)",
    cardOverlay: "rgba(40, 40, 42, 0.95)",
  },
};
