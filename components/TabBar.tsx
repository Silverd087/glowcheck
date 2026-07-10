import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clayShadow, colors, fonts } from "../lib/theme";

const TAB_META: Record<string, { icon: keyof typeof Feather.glyphMap; label: string }> = {
  index: { icon: "home", label: "Home" },
  routine: { icon: "droplet", label: "Routine" },
  progress: { icon: "trending-up", label: "Progress" },
  profile: { icon: "user", label: "You" },
};

// Custom floating clay tab bar with a center scan FAB. Typed loosely on
// purpose: importing @react-navigation types in app code is unsupported
// from Expo SDK 56 onward.
export function ClayTabBar({ state, navigation }: any) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const fabScale = useSharedValue(1);
  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  const routes = state.routes.filter((r: any) => TAB_META[r.name]);
  const half = Math.ceil(routes.length / 2);

  const renderTab = (route: any) => {
    const index = state.routes.findIndex((r: any) => r.key === route.key);
    const focused = state.index === index;
    const meta = TAB_META[route.name];
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={meta.label}
        onPress={() => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        }}
        style={styles.tab}
      >
        <Feather
          name={meta.icon}
          size={21}
          color={focused ? colors.primary : colors.textMuted}
        />
        <Text
          style={[
            styles.tabLabel,
            { color: focused ? colors.primary : colors.textMuted },
          ]}
        >
          {meta.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}
      pointerEvents="box-none"
    >
      <View style={[styles.bar, clayShadow]}>
        {routes.slice(0, half).map(renderTab)}

        <View style={styles.fabSlot}>
          <Animated.View style={[fabStyle, styles.fabShadow]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Scan my face"
              onPressIn={() => {
                fabScale.value = withSpring(0.9, { damping: 14, stiffness: 280 });
              }}
              onPressOut={() => {
                fabScale.value = withSpring(1, { damping: 11, stiffness: 220 });
              }}
              onPress={() => router.push("/scan")}
              style={styles.fab}
            >
              <Feather name="camera" size={24} color="#FFFFFF" />
            </Pressable>
          </Animated.View>
        </View>

        {routes.slice(half).map(renderTab)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    backgroundColor: "transparent",
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 28,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    gap: 3,
    paddingVertical: 6,
    minHeight: 48,
    justifyContent: "center",
  },
  tabLabel: {
    fontSize: 11,
    fontFamily: fonts.medium,
  },
  fabSlot: {
    width: 72,
    alignItems: "center",
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -34,
  },
  fabShadow: {
    shadowColor: "#E11D48",
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
    borderRadius: 29,
  },
});
