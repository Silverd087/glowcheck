import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, GlowTrend, Kicker, Pill } from "../../components/ui";
import { analyze, glowScoreOf } from "../../lib/analysis";
import { streakDays, useStore } from "../../lib/store";
import { colors, fonts } from "../../lib/theme";

export default function Progress() {
  const router = useRouter();
  const { scans } = useStore();

  if (scans.length === 0) {
    return (
      <SafeAreaView style={[styles.screen, styles.emptyWrap]} edges={["top"]}>
        <Card style={{ alignItems: "center", gap: 12 }}>
          <Feather name="trending-up" size={28} color={colors.primary} />
          <Text style={styles.emptyTitle}>nothing to chart yet</Text>
          <Text style={[styles.sub, { textAlign: "center" }]}>
            your first scan sets the baseline. every scan after that becomes a
            trend you can watch climb.
          </Text>
          <Button
            label="Scan my face"
            icon="camera"
            onPress={() => router.push("/scan")}
            style={{ alignSelf: "stretch" }}
          />
        </Card>
      </SafeAreaView>
    );
  }

  const scores = scans.map((s) => glowScoreOf(s.metrics));
  const best = Math.max(...scores);
  const latestScore = scores[scores.length - 1];
  const firstScore = scores[0];
  const totalDelta = latestScore - firstScore;

  const history = scans
    .map((scan, i) => {
      const prev = i > 0 ? scans[i - 1].metrics : null;
      const result = analyze(scan.scanNumber, scan.seed, prev);
      return { scan, result };
    })
    .reverse();

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.logo}>glowcheck</Text>
        <Text style={styles.title}>your progress</Text>
        <Text style={styles.sub}>
          day {streakDays(scans)} · {scans.length} scan{scans.length === 1 ? "" : "s"} logged
        </Text>

        <View style={{ height: 16 }} />

        <Card style={{ gap: 12 }}>
          <Kicker icon="zap" label="glow score journey" />
          {scans.length >= 4 ? (
            <View style={{ alignItems: "center", paddingVertical: 8 }}>
              <GlowTrend scores={scores} maxBars={10} barWidth={18} />
            </View>
          ) : (
            <Text style={styles.sub}>
              {4 - scans.length} more scan{4 - scans.length === 1 ? "" : "s"} until
              your trend chart unlocks — trends need a few points to be honest.
            </Text>
          )}
          <View style={styles.statsRow}>
            <Stat label="now" value={latestScore} />
            <Stat label="best" value={best} />
            <Stat
              label="since scan 1"
              value={totalDelta > 0 ? `+${totalDelta}` : `${totalDelta}`}
              accent={totalDelta > 0 ? colors.teal : colors.textSecondary}
            />
          </View>
        </Card>

        <View style={{ height: 20 }} />

        <Kicker icon="clock" label="scan history" />
        <View style={{ gap: 12, marginTop: 12 }}>
          {history.map(({ scan, result }, i) => (
            <Card key={scan.scanNumber} delay={i * 60} style={styles.historyCard}>
              <View style={styles.historyScore}>
                <Text style={styles.historyScoreNum}>{result.glowScore}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.historyEra}>{result.era.title}</Text>
                <Text style={styles.historyDate}>
                  scan #{scan.scanNumber} ·{" "}
                  {new Date(scan.dateIso).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </Text>
              </View>
              {result.glowDelta !== null && result.glowDelta !== 0 && (
                <Pill
                  label={result.glowDelta > 0 ? `+${result.glowDelta}` : `${result.glowDelta}`}
                  tone={result.glowDelta > 0 ? "teal" : "rose"}
                />
              )}
            </Card>
          ))}
        </View>

        <Text style={styles.disclaimer}>
          cosmetic insights only — not medical advice or a diagnosis.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({
  label,
  value,
  accent = colors.primary,
}: {
  label: string;
  value: number | string;
  accent?: string;
}) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { color: accent }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 24, paddingTop: 16, paddingBottom: 130 },
  emptyWrap: { justifyContent: "center", padding: 24 },
  emptyTitle: { fontSize: 22, fontFamily: fonts.heading, color: colors.heading },
  logo: {
    fontSize: 18,
    fontFamily: fonts.heading,
    color: colors.primary,
    marginBottom: 16,
  },
  title: { fontSize: 30, fontFamily: fonts.heading, color: colors.heading },
  sub: {
    fontSize: 14,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    lineHeight: 21,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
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
  statValue: { fontSize: 22, fontFamily: fonts.heading },
  statLabel: { fontSize: 11, fontFamily: fonts.medium, color: colors.textMuted },
  historyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
  },
  historyScore: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  historyScoreNum: { fontSize: 18, fontFamily: fonts.heading, color: colors.primary },
  historyEra: { fontSize: 16, fontFamily: fonts.medium, color: colors.text },
  historyDate: { fontSize: 12, fontFamily: fonts.body, color: colors.textMuted },
  disclaimer: {
    fontSize: 12,
    fontFamily: fonts.body,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 28,
  },
});
