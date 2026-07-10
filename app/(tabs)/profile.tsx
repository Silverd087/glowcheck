import { Feather } from "@expo/vector-icons";
import React from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, GlowTrend, Kicker } from "../../components/ui";
import { glowScoreOf } from "../../lib/analysis";
import { streakDays, useStore } from "../../lib/store";
import { colors, fonts } from "../../lib/theme";

export default function Profile() {
  const store = useStore();
  const { scans } = store;
  const scores = scans.map((s) => glowScoreOf(s.metrics));
  const best = scores.length > 0 ? Math.max(...scores) : null;

  const confirmReset = () => {
    Alert.alert(
      "Start over?",
      "This deletes all scans, trends, and routine progress from this device. There's no cloud copy — this can't be undone.",
      [
        { text: "Keep my data", style: "cancel" },
        { text: "Delete everything", style: "destructive", onPress: store.reset },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.logo}>glowcheck</Text>

        <Card style={{ alignItems: "center", gap: 10 }}>
          <View style={styles.avatar}>
            <Feather name="smile" size={34} color={colors.primary} />
          </View>
          <Text style={styles.name}>glow-getter</Text>
          <View style={styles.statsRow}>
            <Stat value={scans.length} label="scans" />
            <Stat value={scans.length > 0 ? streakDays(scans) : 0} label="day streak" />
            <Stat value={best ?? "—"} label="best glow" />
          </View>
          {scores.length >= 4 && (
            <View style={{ paddingTop: 6 }}>
              <GlowTrend scores={scores} />
            </View>
          )}
        </Card>

        <View style={{ height: 16 }} />

        <Card delay={100} style={{ gap: 10 }}>
          <Kicker icon="shield" label="your privacy" />
          <PrivacyRow
            icon="smartphone"
            text="scans are analyzed on this phone — photos are never uploaded"
          />
          <PrivacyRow
            icon="refresh-cw"
            text="your scan photo is replaced every time you scan again"
          />
          <PrivacyRow
            icon="bar-chart-2"
            text="only skin trends are kept, so your progress survives"
          />
        </Card>

        <View style={{ height: 16 }} />

        <Card delay={180} style={{ gap: 12 }}>
          <Kicker icon="settings" label="your data" />
          <Text style={styles.sub}>
            everything glowcheck knows lives on this device. wipe it any time.
          </Text>
          <Button label="Start over" variant="secondary" icon="trash-2" onPress={confirmReset} />
        </Card>

        <View style={{ height: 16 }} />

        <Card delay={260} style={{ gap: 6 }}>
          <Kicker icon="info" label="about" />
          <Text style={styles.sub}>glowcheck v0.1.0 — early build</Text>
          <Text style={styles.sub}>
            glowcheck gives cosmetic insights, not medical advice. for skin
            concerns that worry you, see a dermatologist.
          </Text>
        </Card>

        <Text style={styles.footer}>made to make your FYP jealous</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function PrivacyRow({
  icon,
  text,
}: {
  icon: keyof typeof Feather.glyphMap;
  text: string;
}) {
  return (
    <View style={styles.privacyRow}>
      <View style={styles.privacyIcon}>
        <Feather name={icon} size={16} color={colors.teal} />
      </View>
      <Text style={[styles.sub, { flex: 1 }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 24, paddingTop: 16, paddingBottom: 130 },
  logo: {
    fontSize: 18,
    fontFamily: fonts.heading,
    color: colors.primary,
    marginBottom: 16,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 22, fontFamily: fonts.heading, color: colors.heading },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    alignSelf: "stretch",
    marginTop: 4,
  },
  stat: {
    flex: 1,
    backgroundColor: colors.bg,
    borderRadius: 18,
    paddingVertical: 12,
    alignItems: "center",
    gap: 2,
  },
  statValue: { fontSize: 20, fontFamily: fonts.heading, color: colors.primary },
  statLabel: { fontSize: 11, fontFamily: fonts.medium, color: colors.textMuted },
  sub: {
    fontSize: 14,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    lineHeight: 21,
  },
  privacyRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  privacyIcon: {
    width: 30,
    height: 30,
    borderRadius: 12,
    backgroundColor: colors.tealSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    fontSize: 12,
    fontFamily: fonts.body,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 24,
  },
});
