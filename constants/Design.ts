// Spacing scale
export const Spacing = {
	xs: 4,
	sm: 8,
	md: 16,
	lg: 24,
	xl: 32,
	xxl: 48,
} as const;

// Typography
export const Typography = {
	taskText: {
		fontSize: 18,
		lineHeight: 26,
		fontWeight: "400" as const,
	},
	heading: {
		fontSize: 24,
		fontWeight: "500" as const,
	},
	body: {
		fontSize: 15,
		fontWeight: "400" as const,
	},
	buttonLabel: {
		fontSize: 16,
		fontWeight: "500" as const,
	},
} as const;

// Shadow definitions
export const Shadows = {
	card: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
		elevation: 2,
	},
	cardRaised: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 8 },
		shadowOpacity: 0.15,
		shadowRadius: 12,
		elevation: 8,
	},
	fab: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.2,
		shadowRadius: 8,
		elevation: 4,
	},
} as const;

// Dark mode shadow adjustments
export const DarkShadows = {
	card: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.3,
		shadowRadius: 4,
		elevation: 3,
	},
	cardRaised: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 8 },
		shadowOpacity: 0.4,
		shadowRadius: 12,
		elevation: 10,
	},
	fab: {
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.5,
		shadowRadius: 8,
		elevation: 6,
	},
} as const;

// Border radius
export const BorderRadius = {
	card: 12,
	button: 8,
	modal: 16,
	fab: 28, // Half of 56px diameter
} as const;

// Animation spring config
export const SpringConfig = {
	damping: 20,
	stiffness: 300,
	mass: 0.8,
	overshootClamping: false,
} as const;

// Gesture thresholds
export const Gestures = {
	swipeThreshold: 0.4, // 40% of screen width
	swipeRotation: 6, // degrees
} as const;

// Component dimensions
export const Dimensions = {
	fab: 56,
	fabIconSize: 24,
	emptyStateIconSize: 96,
} as const;

// Safe area spacing
export const SafeArea = {
	bottomFab: 20,
	topHeader: 16,
} as const;
