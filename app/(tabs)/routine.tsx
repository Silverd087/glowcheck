import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, CheckDot, Kicker, Pill } from "../../components/ui";
import { RoutineItem, analyze, buildRoutine } from "../../lib/analysis";
import { todayKey, useStore } from "../../lib/store";
import { colors, fonts } from "../../lib/theme";

export default function Routine() {
  const router = useRouter();
  const { scans, checks, toggleCheck } = useStore();

  const routine = useMemo(() => {
    if (scans.length === 0) return null;
    const last = scans[scans.length - 1];
    const prev = scans.length > 1 ? scans[scans.length - 2].metrics : null;
    const result = analyze(last.scanNumber, last.seed, prev);
    return buildRoutine(result.topConcerns);
  }, [scans]);

  if (!routine) {
    return (
      <SafeAreaView style={[styles.screen, styles.emptyWrap]} edges={["top"]}>
        <Card style={{ alignItems: "center", gap: 12 }}>
          <Feather name="droplet" size={28} color={colors.primary} />
          <Text style={styles.emptyTitle}>no routine yet</Text>
          <Text style={[styles.introSub, { textAlign: "center" }]}>
            scan first — your routine is built from what your skin actually
            needs.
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

  const am = routine.filter((r) => r.when !== "pm");
  const pm = routine.filter((r) => r.when !== "am");
  const todayChecks = checks[todayKey()] ?? [];
  const total = am.length + pm.length;
  const done =
    am.filter((r) => todayChecks.includes(`am-${r.step}`)).length +
    pm.filter((r) => todayChecks.includes(`pm-${r.step}`)).length;

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.logo}>glowcheck</Text>
        <View style={styles.titleRow}>
          <Text style={styles.introTitle}>your routine</Text>
          <Pill
            label={`${done} of ${total} done today`}
            tone={done === total ? "teal" : "rose"}
          />
        </View>
        <Text style={styles.introSub}>
          four steps, zero fluff. built from your latest scan — ingredients
          first, then a product that carries them.
        </Text>

        <Section
          title="morning"
          icon="sun"
          prefix="am"
          items={am}
          todayChecks={todayChecks}
          onToggle={toggleCheck}
        />
        <Section
          title="night"
          icon="moon"
          prefix="pm"
          items={pm}
          todayChecks={todayChecks}
          onToggle={toggleCheck}
        />

        <Text style={styles.disclaimer}>
          suggestions, not sponsorships. patch-test new products. cosmetic
          insights only — not medical advice.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({
  title,
  icon,
  prefix,
  items,
  todayChecks,
  onToggle,
}: {
  title: string;
  icon: keyof typeof Feather.glyphMap;
  prefix: "am" | "pm";
  items: RoutineItem[];
  todayChecks: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <View style={{ marginTop: 24 }}>
      <View style={{ marginBottom: 12 }}>
        <Kicker icon={icon} label={title} />
      </View>
      <View style={{ gap: 12 }}>
        {items.map((item, i) => (
          <ProductCard
            key={`${title}-${item.product.id}`}
            item={item}
            index={i + 1}
            delay={i * 70}
            checked={todayChecks.includes(`${prefix}-${item.step}`)}
            onToggle={() => onToggle(`${prefix}-${item.step}`)}
          />
        ))}
      </View>
    </View>
  );
}

function ProductCard({
  item,
  index,
  delay,
  checked,
  onToggle,
}: {
  item: RoutineItem;
  index: number;
  delay: number;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <Card delay={delay} style={{ gap: 8 }}>
      <View style={styles.cardHeader}>
        <Pill label={`${index} · ${item.stepLabel}`} tone="rose" />
        <Text style={styles.price}>${item.product.priceUsd}</Text>
      </View>
      <Text style={styles.productName}>
        {item.product.brand} — {item.product.name}
      </Text>
      <Text style={styles.ingredient}>{item.product.heroIngredient}</Text>
      <Text style={styles.why}>why: {item.why}</Text>
      <View style={styles.cardFooter}>
        <View style={{ flex: 1 }}>
          <CheckDot checked={checked} label="done today" onToggle={onToggle} />
        </View>
        <Pressable
          onPress={() => Linking.openURL(item.product.url).catch(() => {})}
          hitSlop={8}
          style={styles.linkRow}
        >
          <Text style={styles.link}>check it out</Text>
          <Feather name="external-link" size={15} color={colors.accent} />
        </Pressable>
      </View>
    </Card>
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
  introTitle: {
    fontSize: 30,
    fontFamily: fonts.heading,
    color: colors.heading,
  },
  introSub: {
    fontSize: 15,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  price: { fontSize: 15, fontFamily: fonts.heading, color: colors.heading },
  productName: { fontSize: 17, fontFamily: fonts.medium, color: colors.text },
  ingredient: { fontSize: 13, fontFamily: fonts.medium, color: colors.primary },
  why: {
    fontSize: 14,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  linkRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  link: { fontSize: 14, fontFamily: fonts.medium, color: colors.accent },
  disclaimer: {
    fontSize: 12,
    fontFamily: fonts.body,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 28,
    lineHeight: 18,
  },
});
