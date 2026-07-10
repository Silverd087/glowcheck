// Claymorphism design system (ui-ux-pro-max): vibrant rose, soft clay
// surfaces, big radii, springy press feedback, Space Grotesk type.
export const colors = {
  bg: "#FFF1F2",
  card: "#FFFFFF",
  primary: "#E11D48",
  primarySoft: "#FFE4E6",
  secondary: "#FB7185",
  accent: "#2563EB",
  heading: "#881337",
  text: "#4C0519",
  textSecondary: "#7A5C63",
  textMuted: "#A88E95",
  muted: "#F0ECF2",
  border: "#FECDD3",
  tealSoft: "#D7F5E8",
  teal: "#0E7A5F",
  amberSoft: "#FDEBCF",
  amberText: "#7A4A08",
};

export const radius = {
  outer: 40,
  card: 32,
  control: 20,
  pill: 999,
};

export const fonts = {
  heading: "SpaceGrotesk_700Bold",
  medium: "SpaceGrotesk_500Medium",
  body: "SpaceGrotesk_400Regular",
};

// Clay shadow: soft, tinted, deep. Android renders via elevation.
export const clayShadow = {
  shadowColor: "#E11D48",
  shadowOpacity: 0.18,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 8 },
  elevation: 6,
} as const;

export const clayShadowSmall = {
  shadowColor: "#E11D48",
  shadowOpacity: 0.22,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 4 },
  elevation: 4,
} as const;
