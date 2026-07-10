import { Feather } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import {
  clayShadow,
  clayShadowSmall,
  colors,
  fonts,
  radius,
} from "../lib/theme";

export function Button({
  label,
  onPress,
  variant = "primary",
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  icon?: keyof typeof Feather.glyphMap;
  style?: ViewStyle;
}) {
  const primary = variant === "primary";
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[animatedStyle, primary && clayShadowSmall, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          scale.value = withSpring(0.92, { damping: 14, stiffness: 260 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 12, stiffness: 220 });
        }}
        android_ripple={{
          color: primary ? "rgba(255,255,255,0.25)" : "rgba(225,29,72,0.12)",
          foreground: true,
        }}
        style={[styles.button, primary ? styles.buttonPrimary : styles.buttonSecondary]}
      >
        {icon && (
          <Feather
            name={icon}
            size={17}
            color={primary ? "#FFFFFF" : colors.primary}
          />
        )}
        <Text
          style={[
            styles.buttonLabel,
            { color: primary ? "#FFFFFF" : colors.primary },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function Pill({
  label,
  tone = "rose",
}: {
  label: string;
  tone?: "rose" | "teal" | "amber";
}) {
  const tones = {
    rose: { bg: colors.primarySoft, fg: colors.heading },
    teal: { bg: colors.tealSoft, fg: colors.teal },
    amber: { bg: colors.amberSoft, fg: colors.amberText },
  } as const;
  const t = tones[tone];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <Text style={[styles.pillLabel, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

export function Card({
  children,
  style,
  delay = 0,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  delay?: number;
}) {
  return (
    <Animated.View
      entering={FadeInDown.duration(420).delay(delay)}
      style={[styles.card, clayShadow, style]}
    >
      {children}
    </Animated.View>
  );
}

export function Kicker({
  icon,
  label,
  color = colors.textMuted,
}: {
  icon?: keyof typeof Feather.glyphMap;
  label: string;
  color?: string;
}) {
  return (
    <View style={styles.kickerRow}>
      {icon && <Feather name={icon} size={13} color={color} />}
      <Text style={[styles.kickerText, { color }]}>{label}</Text>
    </View>
  );
}

export function CheckDot({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  return (
    <Pressable
      onPress={() => {
        scale.value = withSpring(0.88, { damping: 14, stiffness: 300 });
        scale.value = withSpring(1, { damping: 10, stiffness: 200 });
        onToggle();
      }}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      style={styles.checkRow}
    >
      <Animated.View
        style={[
          styles.checkCircle,
          checked && { backgroundColor: colors.primary, borderColor: colors.primary },
          animatedStyle,
        ]}
      >
        {checked && <Feather name="check" size={16} color="#FFFFFF" />}
      </Animated.View>
      <Text
        style={[
          styles.checkLabel,
          checked && { color: colors.textMuted, textDecorationLine: "line-through" },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// Mini bar trend of glow scores. Only render with 4+ points — below that
// a stat card is the right presentation (ui-ux-pro-max chart guidance).
export function GlowTrend({
  scores,
  maxBars = 7,
  barWidth = 12,
}: {
  scores: number[];
  maxBars?: number;
  barWidth?: number;
}) {
  const recent = scores.slice(-maxBars);
  const min = Math.min(...recent);
  const max = Math.max(...recent);
  const range = Math.max(max - min, 1);
  return (
    <View
      style={styles.trendRow}
      accessibilityLabel={`glow score trend, latest ${recent[recent.length - 1]}`}
    >
      {recent.map((score, i) => {
        const h = 16 + ((score - min) / range) * 40;
        const isLast = i === recent.length - 1;
        return (
          <View key={i} style={{ alignItems: "center", gap: 4 }}>
            <View
              style={{
                width: barWidth,
                borderRadius: barWidth / 2,
                height: h,
                backgroundColor: isLast ? colors.primary : colors.primarySoft,
              }}
            />
            {isLast && <Text style={styles.trendBarLabel}>{score}</Text>}
          </View>
        );
      })}
    </View>
  );
}

// Soft decorative clay blob that drifts slowly. Purely ambient and
// hidden from accessibility.
export function Blob({
  size,
  color,
  style,
}: {
  size: number;
  color: string;
  style?: ViewStyle;
}) {
  const drift = useSharedValue(0);
  useEffect(() => {
    drift.value = withRepeat(withTiming(1, { duration: 6000 }), -1, true);
  }, [drift]);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: drift.value * 20 - 10 },
      { translateX: drift.value * 12 - 6 },
    ],
  }));
  return (
    <Animated.View
      aria-hidden={true}
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity: 0.55,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: radius.control,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    overflow: "hidden",
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
  },
  buttonSecondary: {
    backgroundColor: colors.primarySoft,
  },
  buttonLabel: {
    fontSize: 16,
    fontFamily: fonts.heading,
  },
  pill: {
    borderRadius: radius.pill,
    paddingVertical: 7,
    paddingHorizontal: 14,
    alignSelf: "flex-start",
  },
  pillLabel: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 22,
  },
  kickerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  kickerText: {
    fontSize: 12,
    letterSpacing: 1.5,
    fontFamily: fonts.medium,
    textTransform: "uppercase",
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
    minHeight: 44,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  checkLabel: { fontSize: 15, fontFamily: fonts.medium, color: colors.text, flex: 1 },
  trendRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
    paddingTop: 4,
  },
  trendBarLabel: {
    fontSize: 11,
    fontFamily: fonts.medium,
    color: colors.primary,
  },
});
