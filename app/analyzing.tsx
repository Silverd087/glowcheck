import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../lib/theme";

const STAGES = [
  "mapping hydration zones",
  "reading tone and texture",
  "checking your glow levels",
  "building your result",
];

export default function Analyzing() {
  const router = useRouter();
  const { seed } = useLocalSearchParams<{ seed: string }>();
  const [stage, setStage] = useState(0);
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.12, duration: 600, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    ).start();
  }, [pulse]);

  useEffect(() => {
    const stepper = setInterval(
      () => setStage((s) => Math.min(s + 1, STAGES.length - 1)),
      850
    );
    const done = setTimeout(() => {
      router.replace({
        pathname: "/result",
        params: { seed: seed ?? "0", fresh: "1" },
      });
    }, 3600);
    return () => {
      clearInterval(stepper);
      clearTimeout(done);
    };
  }, [router, seed]);

  return (
    <View style={styles.screen}>
      <Animated.View style={[styles.orb, { transform: [{ scale: pulse }] }]}>
        <View style={styles.orbInner} />
      </Animated.View>
      <Text style={styles.stageText}>{STAGES[stage]}</Text>
      <Text style={styles.stageSub}>on your device only — nothing uploads</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  orb: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    shadowColor: "#E11D48",
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  orbInner: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primary,
  },
  stageText: { fontSize: 19, fontFamily: fonts.heading, color: colors.heading },
  stageSub: { fontSize: 13, fontFamily: fonts.body, color: colors.textMuted },
});
