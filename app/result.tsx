import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef } from "react";
import { Image, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, Pill } from "../components/ui";
import { MetricRead, ScanResult, analyze } from "../lib/analysis";
import { getLatestPhoto } from "../lib/session";
import { streakDays, useStore } from "../lib/store";
import { clayShadowSmall, colors, fonts } from "../lib/theme";

export default function Result() {
  const router = useRouter();
  const store = useStore();
  const { seed, fresh } = useLocalSearchParams<{ seed?: string; fresh?: string }>();
  const recorded = useRef(false);

  const isFresh = fresh === "1";

  // For a fresh scan, compute the new record once and persist it.
  useEffect(() => {
    if (!isFresh || recorded.current || !store.hydrated) return;
    recorded.current = true;
    const scanNumber = store.scans.length + 1;
    const seedNum = Number(seed ?? 0);
    const previous =
      store.scans.length > 0 ? store.scans[store.scans.length - 1].metrics : null;
    const result = analyze(scanNumber, seedNum, previous);
    store.addScan({
      scanNumber,
      dateIso: new Date().toISOString(),
      seed: seedNum,
      metrics: result.metrics,
    });
  }, [isFresh, seed, store]);

  const result: ScanResult | null = useMemo(() => {
    if (store.scans.length === 0) return null;
    const last = store.scans[store.scans.length - 1];
    const prev =
      store.scans.length > 1 ? store.scans[store.scans.length - 2].metrics : null;
    return analyze(last.scanNumber, last.seed, prev);
  }, [store.scans]);

  if (!result) {
    return (
      <SafeAreaView style={[styles.screen, { justifyContent: "center", padding: 28 }]}>
        <Text style={styles.subtitle}>no scans yet — go get your baseline.</Text>
        <View style={{ height: 16 }} />
        <Button label="Scan my face" onPress={() => router.replace("/scan")} />
      </SafeAreaView>
    );
  }

  const day = streakDays(store.scans);
  const photoUri = getLatestPhoto();

  const share = () => {
    const deltaPart =
      result.glowDelta !== null && result.glowDelta > 0
        ? ` (+${result.glowDelta} since last scan)`
        : "";
    Share.share({
      message: `glow score ${result.glowScore}${deltaPart} — ${result.era.title}, day ${day} of my glow-up arc on glowcheck`,
    }).catch(() => {});
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.headerRow}>
          <Text style={styles.logo}>glowcheck</Text>
          <Text style={styles.scanMeta}>scan #{result.scanNumber}</Text>
        </View>

        <Card style={{ alignItems: "center", gap: 6 }}>
          <View style={styles.ringWrap}>
            <View style={styles.ring}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.ringPhoto} />
              ) : (
                <View style={styles.ringInner}>
                  <Text style={styles.ringCheck}>scanned</Text>
                </View>
              )}
            </View>
            <View style={styles.scoreBadge}>
              <Text style={styles.scoreNumber}>{result.glowScore}</Text>
              <Text style={styles.scoreLabel}>glow score</Text>
            </View>
          </View>
          {result.glowDelta !== null && result.glowDelta !== 0 && (
            <Pill
              label={
                result.glowDelta > 0
                  ? `up ${result.glowDelta} since last scan`
                  : `down ${Math.abs(result.glowDelta)} — rough week, it happens`
              }
              tone={result.glowDelta > 0 ? "teal" : "rose"}
            />
          )}

          <Text style={styles.kicker}>your skin era</Text>
          <Text style={styles.eraTitle}>{result.era.title}</Text>
          <Text style={styles.subtitle}>{result.era.subtitle}</Text>

          <View style={styles.metricGrid}>
            {result.reads.map((read) => (
              <Metric key={read.key} read={read} />
            ))}
          </View>

          <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
            <Pill label={`day ${day}`} tone="amber" />
            <Pill label={result.era.badge} tone="teal" />
          </View>

          <Text style={styles.watermark}>@glowcheck.app</Text>
        </Card>

        <View style={{ height: 16 }} />
        <Button label="Share my era" icon="share-2" onPress={share} />
        <View style={{ height: 10 }} />
        <Button
          label="See my routine"
          variant="secondary"
          icon="droplet"
          onPress={() => router.push("/routine")}
        />
        <View style={{ height: 10 }} />
        <Button
          label="Home"
          variant="secondary"
          icon="home"
          onPress={() => router.replace("/")}
        />

        <Text style={styles.disclaimer}>
          cosmetic insights only — not medical advice or a diagnosis.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Metric({ read }: { read: MetricRead }) {
  let text = "baseline set";
  let color = colors.textSecondary;

  if (read.deltaPct !== null) {
    if (read.trend === "improving") {
      color = colors.teal;
      text =
        read.key === "redness"
          ? `calming down ${Math.abs(read.deltaPct)}%`
          : `up ${read.deltaPct}%`;
    } else if (read.trend === "declining") {
      color = colors.primary;
      text = read.key === "redness" ? "flaring a bit" : "needs attention";
    } else {
      text = "steady";
    }
  }

  return (
    <View style={styles.metricCell}>
      <Text style={styles.metricLabel}>{read.label}</Text>
      <Text style={[styles.metricValue, { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 24, paddingTop: 12 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  logo: { fontSize: 18, fontFamily: fonts.heading, color: colors.primary },
  scanMeta: { fontSize: 13, fontFamily: fonts.body, color: colors.textMuted },
  ringWrap: { alignItems: "center", marginBottom: 12 },
  ring: {
    width: 156,
    height: 156,
    borderRadius: 78,
    borderWidth: 6,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  ringPhoto: {
    width: 144,
    height: 144,
    borderRadius: 72,
    transform: [{ scaleX: -1 }],
  },
  ringInner: {
    width: 144,
    height: 144,
    borderRadius: 72,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  scoreBadge: {
    marginTop: -28,
    backgroundColor: colors.card,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 20,
    alignItems: "center",
    ...clayShadowSmall,
  },
  scoreNumber: {
    fontSize: 26,
    fontFamily: fonts.heading,
    color: colors.primary,
    lineHeight: 28,
  },
  scoreLabel: {
    fontSize: 10,
    fontFamily: fonts.medium,
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  ringCheck: { fontSize: 13, fontFamily: fonts.medium, color: colors.heading },
  kicker: {
    fontSize: 12,
    letterSpacing: 1.5,
    fontFamily: fonts.medium,
    color: colors.textMuted,
    textTransform: "uppercase",
    marginTop: 10,
  },
  eraTitle: { fontSize: 30, fontFamily: fonts.heading, color: colors.heading },
  subtitle: {
    fontSize: 14,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 21,
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 16,
    marginBottom: 8,
  },
  metricCell: {
    width: "48%",
    backgroundColor: colors.bg,
    borderRadius: 20,
    padding: 14,
    gap: 2,
  },
  metricLabel: { fontSize: 12, fontFamily: fonts.body, color: colors.textMuted },
  metricValue: { fontSize: 15, fontFamily: fonts.medium },
  watermark: {
    fontSize: 12,
    fontFamily: fonts.body,
    color: colors.textMuted,
    marginTop: 12,
  },
  disclaimer: {
    fontSize: 12,
    fontFamily: fonts.body,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 24,
  },
});
