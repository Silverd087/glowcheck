import { useRouter } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Blob, Button } from "../components/ui";
import { useStore } from "../lib/store";
import { colors, fonts } from "../lib/theme";

export default function Onboarding() {
  const router = useRouter();
  const { completeOnboarding } = useStore();
  const [step, setStep] = useState<"welcome" | "age" | "blocked" | "consent">(
    "welcome"
  );

  return (
    <SafeAreaView style={styles.screen}>
      <Blob size={220} color={colors.primarySoft} style={{ top: -60, right: -70 }} />
      <Blob size={140} color={colors.tealSoft} style={{ bottom: 110, left: -50 }} />
      <Blob size={90} color={colors.amberSoft} style={{ top: 220, right: 30 }} />

      <View style={styles.body}>
        <Text style={styles.logo}>glowcheck</Text>

        {step === "welcome" && (
          <>
            <Text style={styles.heroTitle}>
              your FYP doesn't know your face.{"\n"}we do.
            </Text>
            <Text style={styles.heroSub}>
              scan your skin, get a routine that actually fits it, and watch
              the glow-up arc happen week by week.
            </Text>
            <Button label="Let's go" icon="arrow-right" onPress={() => setStep("age")} />
          </>
        )}

        {step === "age" && (
          <>
            <Text style={styles.heroTitle}>quick one — how old are you?</Text>
            <Text style={styles.heroSub}>glowcheck is for ages 16 and up.</Text>
            <Button label="I'm 16 or older" onPress={() => setStep("consent")} />
            <View style={{ height: 12 }} />
            <Button
              label="I'm under 16"
              variant="secondary"
              onPress={() => setStep("blocked")}
            />
          </>
        )}

        {step === "blocked" && (
          <>
            <Text style={styles.heroTitle}>come back at 16</Text>
            <Text style={styles.heroSub}>
              your skin is still figuring itself out — and honestly, it's
              doing fine. glowcheck is designed for 16+.
            </Text>
          </>
        )}

        {step === "consent" && (
          <>
            <Text style={styles.heroTitle}>your face stays on your phone</Text>
            <View style={{ gap: 10, marginBottom: 24 }}>
              <Text style={styles.consentLine}>
                • scans are analyzed on your device and never uploaded — your
                scan photo stays in the app's private storage and is replaced
                on your next scan
              </Text>
              <Text style={styles.consentLine}>
                • we keep only your skin trends, so you can see progress
              </Text>
              <Text style={styles.consentLine}>
                • glowcheck gives cosmetic insights, not medical advice — for
                skin concerns that worry you, see a dermatologist
              </Text>
            </View>
            <Button
              label="Sounds fair, let's glow"
              icon="check"
              onPress={() => {
                completeOnboarding();
                router.replace("/");
              }}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1, justifyContent: "center", padding: 28 },
  logo: {
    fontSize: 22,
    fontFamily: fonts.heading,
    color: colors.primary,
    marginBottom: 24,
  },
  heroTitle: {
    fontSize: 30,
    fontFamily: fonts.heading,
    color: colors.heading,
    lineHeight: 38,
    marginBottom: 12,
  },
  heroSub: {
    fontSize: 16,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: 28,
  },
  consentLine: {
    fontSize: 15,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
});
