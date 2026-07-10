import { Redirect, useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Blob,
  Button,
  Card,
  CheckDot,
  GlowTrend,
  Kicker,
  Pill,
} from "../../components/ui";
import { analyze, buildRoutine, glowScoreOf } from "../../lib/analysis";
import {
  daysUntilNextScan,
  streakDays,
  todayKey,
  useStore,
} from "../../lib/store";
import { colors, fonts } from "../../lib/theme";
import { tipForToday } from "../../lib/tips";

export default function Home() {
  const router = useRouter();
  const store = useStore();
  const { scans, checks, toggleCheck } = store;

  if (!store.hydrated) return null;
  if (!store.onboarded) return <Redirect href="/onboarding" />;

  const hasScans = scans.length > 0;
  const last = hasScans ? scans[scans.length - 1] : null;
  const latest = last
    ? analyze(
        last.scanNumber,
        last.seed,
        scans.length > 1 ? scans[scans.length - 2].metrics : null
      )
    : null;
  const nextIn = daysUntilNextScan(scans);
  const tip = tipForToday();

  const routine = latest ? buildRoutine(latest.topConcerns) : null;
  const todayChecks = checks[todayKey()] ?? [];
  const checkItems = routine
    ? [
        ...routine
          .filter((r) => r.when !== "pm")
          .map((r) => ({ id: `am-${r.step}`, label: `AM · ${r.stepLabel}` })),
        ...routine
          .filter((r) => r.when !== "am")
          .map((r) => ({ id: `pm-${r.step}`, label: `PM · ${r.stepLabel}` })),
      ]
    : [];
  const doneCount = checkItems.filter((i) => todayChecks.includes(i.id)).length;

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <Blob size={220} color={colors.primarySoft} style={{ top: -60, right: -70 }} />
      <Blob size={140} color={colors.tealSoft} style={{ bottom: 110, left: -50 }} />
      <Blob size={90} color={colors.amberSoft} style={{ top: 220, right: 30 }} />

      <ScrollView contentContainerStyle={styles.body}>
        <Pressable onLongPress={store.reset} delayLongPress={2000}>
          <Text style={styles.logo}>glowcheck</Text>
        </Pressable>

        <Text style={styles.greeting}>
          {hasScans ? "hey, glow-getter" : "hey, future glow-getter"}
        </Text>
        <Text style={styles.greetingSub}>
          {hasScans
            ? `day ${streakDays(scans)} of your glow-up arc`
            : "your glow-up arc starts with one scan"}
        </Text>

        {!hasScans && (
          <>
            <Card style={{ alignItems: "center", gap: 12 }}>
              <Kicker icon="camera" label="scan #1" />
              <Text style={styles.cardTitle}>let's get your baseline</Text>
              <Text style={[styles.cardSub, { textAlign: "center" }]}>
                30 seconds, decent lighting, no filter. that's it.
              </Text>
              <Button
                label="Scan my face"
                icon="camera"
                onPress={() => router.push("/scan")}
                style={{ alignSelf: "stretch" }}
              />
            </Card>

            <View style={{ height: 16 }} />

            <Card delay={120} style={{ gap: 14 }}>
              <Kicker icon="gift" label="what you'll get" />
              <PreviewRow
                num="01"
                title="your glow score"
                sub="a 0-100 read of your skin's current state — built to climb"
              />
              <PreviewRow
                num="02"
                title="a routine that fits"
                sub="4 steps, ingredient-first, no 12-step chaos"
              />
              <PreviewRow
                num="03"
                title="proof it's working"
                sub="weekly re-scans turn into trends you can screenshot"
              />
            </Card>
          </>
        )}

        {hasScans && latest && (
          <>
            <Card style={{ gap: 10 }}>
              <View style={styles.heroTopRow}>
                <View>
                  <Kicker icon="zap" label="glow score" />
                  <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
                    <Text style={styles.scoreBig}>{latest.glowScore}</Text>
                    {latest.glowDelta !== null && latest.glowDelta !== 0 && (
                      <Text
                        style={[
                          styles.scoreDelta,
                          { color: latest.glowDelta > 0 ? colors.teal : colors.primary },
                        ]}
                      >
                        {latest.glowDelta > 0 ? `+${latest.glowDelta}` : latest.glowDelta}
                      </Text>
                    )}
                  </View>
                </View>
                {scans.length >= 4 && (
                  <GlowTrend scores={scans.map((s) => glowScoreOf(s.metrics))} />
                )}
              </View>
              <Text style={styles.cardTitle}>{latest.era.title}</Text>
              <Text style={styles.cardSub}>{latest.era.subtitle}</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
                <Pill label={`day ${streakDays(scans)}`} tone="amber" />
                <Pill label={latest.era.badge} tone="teal" />
              </View>
            </Card>

            <View style={{ height: 16 }} />

            {checkItems.length > 0 && (
              <>
                <Card delay={100} style={{ gap: 4 }}>
                  <View style={styles.heroTopRow}>
                    <Kicker icon="droplet" label="today's routine" />
                    <Pill
                      label={`${doneCount} of ${checkItems.length} done`}
                      tone={doneCount === checkItems.length ? "teal" : "rose"}
                    />
                  </View>
                  {checkItems.map((item) => (
                    <CheckDot
                      key={item.id}
                      label={item.label}
                      checked={todayChecks.includes(item.id)}
                      onToggle={() => toggleCheck(item.id)}
                    />
                  ))}
                  <Pressable onPress={() => router.push("/routine")} hitSlop={8}>
                    <Text style={styles.linkText}>see products for each step →</Text>
                  </Pressable>
                </Card>
                <View style={{ height: 16 }} />
              </>
            )}

            <Card delay={180} style={{ gap: 12 }}>
              <Kicker icon="camera" label="next scan" />
              <Text style={styles.cardSub}>
                {nextIn > 0
                  ? `unlocks in ${nextIn} day${nextIn === 1 ? "" : "s"} — trends need time to be real`
                  : "your next scan is ready — let's see the progress"}
              </Text>
              <Button label="Scan again" icon="camera" onPress={() => router.push("/scan")} />
            </Card>
          </>
        )}

        <View style={{ height: 16 }} />

        <Card delay={240} style={{ gap: 6, backgroundColor: colors.amberSoft }}>
          <Kicker icon="sun" label="tip of the day" color={colors.amberText} />
          <Text style={[styles.previewTitle, { color: colors.amberText }]}>
            {tip.title}
          </Text>
          <Text style={[styles.cardSub, { color: colors.amberText }]}>{tip.body}</Text>
        </Card>

        <Text style={styles.disclaimer}>
          cosmetic insights only — not medical advice or a diagnosis.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function PreviewRow({ num, title, sub }: { num: string; title: string; sub: string }) {
  return (
    <View style={styles.previewRow}>
      <View style={styles.previewBadge}>
        <Text style={styles.previewBadgeText}>{num}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.previewTitle}>{title}</Text>
        <Text style={styles.cardSub}>{sub}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 24, paddingTop: 16, paddingBottom: 130 },
  logo: {
    fontSize: 22,
    fontFamily: fonts.heading,
    color: colors.primary,
    marginBottom: 24,
  },
  greeting: {
    fontSize: 26,
    fontFamily: fonts.heading,
    color: colors.heading,
  },
  greetingSub: {
    fontSize: 14,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    marginBottom: 20,
  },
  cardTitle: { fontSize: 26, fontFamily: fonts.heading, color: colors.heading },
  cardSub: {
    fontSize: 14,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    lineHeight: 21,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  scoreBig: {
    fontSize: 44,
    lineHeight: 48,
    fontFamily: fonts.heading,
    color: colors.primary,
  },
  scoreDelta: {
    fontSize: 18,
    fontFamily: fonts.heading,
    marginBottom: 6,
  },
  previewRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  previewBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  previewBadgeText: {
    fontSize: 13,
    fontFamily: fonts.heading,
    color: colors.primary,
  },
  previewTitle: {
    fontSize: 16,
    fontFamily: fonts.medium,
    color: colors.text,
    marginBottom: 2,
  },
  linkText: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.accent,
    marginTop: 8,
  },
  disclaimer: {
    fontSize: 12,
    fontFamily: fonts.body,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 24,
  },
});
