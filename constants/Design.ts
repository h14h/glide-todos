// Spacing scale - based on 4px grid
export const Spacing = {
	xs: 4,
	sm: 8,
	md: 16,
	lg: 24,
	xl: 32,
	xxl: 48,
	xxxl: 64,
} as const;

// Typography - refined hierarchy with better visual rhythm
export const Typography = {
	// Hero text for empty states and key moments
	hero: {
		fontSize: 28,
		lineHeight: 36,
		fontWeight: "600" as const,
		letterSpacing: -0.5,
	},
	// Task text - the star of the show, generous and readable
	taskText: {
		fontSize: 20,
		lineHeight: 30,
		fontWeight: "400" as const,
		letterSpacing: -0.2,
	},
	// Large task text for action card emphasis
	taskTextLarge: {
		fontSize: 22,
		lineHeight: 32,
		fontWeight: "500" as const,
		letterSpacing: -0.3,
	},
	// Section headings
	heading: {
		fontSize: 20,
		lineHeight: 26,
		fontWeight: "600" as const,
		letterSpacing: -0.3,
	},
	// Subheadings
	subheading: {
		fontSize: 17,
		lineHeight: 22,
		fontWeight: "500" as const,
		letterSpacing: -0.1,
	},
	// Body text
	body: {
		fontSize: 15,
		lineHeight: 22,
		fontWeight: "400" as const,
	},
	// Small body text for hints and captions
	caption: {
		fontSize: 13,
		lineHeight: 18,
		fontWeight: "400" as const,
	},
	// Button labels - confident but not shouty
	buttonLabel: {
		fontSize: 16,
		lineHeight: 20,
		fontWeight: "600" as const,
		letterSpacing: 0.2,
	},
	// Small button labels
	buttonLabelSmall: {
		fontSize: 14,
		lineHeight: 18,
		fontWeight: "500" as const,
		letterSpacing: 0.1,
	},
} as const;

// Shadow definitions - more nuanced depth
export const Shadows = {
	// Subtle shadow for resting cards
	card: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.06,
		shadowRadius: 3,
		elevation: 2,
	},
	// Medium elevation for interactive cards
	cardMedium: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 3 },
		shadowOpacity: 0.08,
		shadowRadius: 6,
		elevation: 4,
	},
	// Raised shadow for active/dragged cards
	cardRaised: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 12 },
		shadowOpacity: 0.12,
		shadowRadius: 20,
		elevation: 12,
	},
	// Button shadow - subtle lift
	button: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.08,
		shadowRadius: 4,
		elevation: 3,
	},
	// FAB shadow - prominent float
	fab: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 6 },
		shadowOpacity: 0.18,
		shadowRadius: 12,
		elevation: 8,
	},
	// Modal shadow - deep float
	modal: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 16 },
		shadowOpacity: 0.2,
		shadowRadius: 32,
		elevation: 16,
	},
} as const;

// Dark mode shadow adjustments
export const DarkShadows = {
	card: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.2,
		shadowRadius: 3,
		elevation: 2,
	},
	cardMedium: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 3 },
		shadowOpacity: 0.25,
		shadowRadius: 6,
		elevation: 4,
	},
	cardRaised: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 12 },
		shadowOpacity: 0.35,
		shadowRadius: 20,
		elevation: 12,
	},
	button: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.25,
		shadowRadius: 4,
		elevation: 3,
	},
	fab: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 6 },
		shadowOpacity: 0.4,
		shadowRadius: 12,
		elevation: 8,
	},
	modal: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 16 },
		shadowOpacity: 0.5,
		shadowRadius: 32,
		elevation: 16,
	},
} as const;

// Border radius - softer, more organic feel
export const BorderRadius = {
	xs: 4,
	sm: 8,
	card: 16, // Increased for softer appearance
	button: 12, // Rounder buttons
	buttonSmall: 8,
	modal: 20, // More prominent rounding
	fab: 30, // Half of 60px diameter
	full: 9999, // Fully rounded
} as const;

// Animation spring configs for different contexts
export const SpringConfig = {
	// Default - balanced feel
	default: {
		damping: 20,
		stiffness: 300,
		mass: 0.8,
		overshootClamping: false,
	},
	// Gentle - for subtle UI feedback
	gentle: {
		damping: 25,
		stiffness: 200,
		mass: 1,
		overshootClamping: false,
	},
	// Snappy - for quick interactions
	snappy: {
		damping: 18,
		stiffness: 400,
		mass: 0.6,
		overshootClamping: false,
	},
	// Bouncy - for playful moments
	bouncy: {
		damping: 12,
		stiffness: 250,
		mass: 0.8,
		overshootClamping: false,
	},
} as const;

// Gesture thresholds
export const Gestures = {
	swipeThreshold: 0.35, // 35% of screen width - slightly easier
	swipeRotation: 8, // degrees - more dramatic rotation
	velocityThreshold: 500, // Velocity threshold for quick swipes
} as const;

// Component dimensions
export const Dimensions = {
	fab: 60, // Slightly larger for better touch target
	fabIconSize: 26,
	emptyStateIconSize: 80, // Slightly smaller for elegance
	cardMinHeight: 100, // Minimum card height
	buttonHeight: 52, // Standard button height
	buttonHeightSmall: 44, // Small button height
	inputHeight: 52, // Standard input height
} as const;

// Safe area spacing
export const SafeArea = {
	bottomFab: 24,
	topHeader: 16,
	horizontalPadding: 20,
} as const;

// Timing for non-spring animations
export const Timing = {
	fast: 150,
	normal: 250,
	slow: 400,
} as const;
