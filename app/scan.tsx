import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCameraPermission, usePhotoOutput } from "react-native-vision-camera";
import { Camera, type Face } from "react-native-vision-camera-face-detector";
import { Button } from "../components/ui";
import { setLatestPhoto } from "../lib/session";
import { colors, fonts } from "../lib/theme";

type Phase = "searching" | "aligning" | "locking" | "captured";

const HOLD_MS = 1200;
const WINDOW = Dimensions.get("window");

export default function Scan() {
  const router = useRouter();
  const { hasPermission, requestPermission, canRequestPermission } =
    useCameraPermission();
  const photoOutput = usePhotoOutput();

  const [phase, setPhase] = useState<Phase>("searching");
  const goodSince = useRef<number | null>(null);
  const capturing = useRef(false);

  useEffect(() => {
    if (!hasPermission && canRequestPermission) requestPermission();
  }, [hasPermission, canRequestPermission, requestPermission]);

  const capture = useCallback(async () => {
    if (capturing.current) return;
    capturing.current = true;
    setPhase("captured");
    try {
      const photo = await photoOutput.capturePhoto(
        { enableShutterSound: false },
        {}
      );
      const path = await photo.saveToTemporaryFileAsync();
      (photo as unknown as { dispose?: () => void }).dispose?.();
      setLatestPhoto(`file://${path}`);
    } catch {
      setLatestPhoto(null);
    }
    const seed = Date.now() % 100000;
    router.replace({ pathname: "/analyzing", params: { seed: String(seed) } });
  }, [photoOutput, router]);

  const onFacesDetected = useCallback(
    (faces: Face[]) => {
      if (capturing.current) return;
      let good = false;
      if (faces.length === 1) {
        const b = faces[0].bounds;
        const widthRatio = b.width / WINDOW.width;
        const cx = (b.x + b.width / 2) / WINDOW.width - 0.5;
        const cy = (b.y + b.height / 2) / WINDOW.height - 0.5;
        const offCenter = Math.sqrt(cx * cx + cy * cy);
        good = widthRatio > 0.38 && offCenter < 0.2;
      }
      const now = Date.now();
      if (good) {
        if (goodSince.current === null) goodSince.current = now;
        if (now - goodSince.current >= HOLD_MS) {
          capture();
        } else {
          setPhase("locking");
        }
      } else {
        goodSince.current = null;
        setPhase(faces.length >= 1 ? "aligning" : "searching");
      }
    },
    [capture]
  );

  if (!hasPermission) {
    return (
      <SafeAreaView style={[styles.screen, styles.center, { padding: 28 }]}>
        <Text style={styles.permissionTitle}>camera time</Text>
        <Text style={styles.permissionSub}>
          glowcheck needs the camera to scan your skin. the photo is analyzed
          on your phone and never uploaded.
          {!canRequestPermission &&
            "\n\ncamera access is blocked — enable it for glowcheck in your phone's settings."}
        </Text>
        {canRequestPermission && (
          <>
            <Button label="Allow camera" onPress={requestPermission} />
            <View style={{ height: 12 }} />
          </>
        )}
        <Button label="Go back" variant="secondary" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const hints: Record<Phase, { title: string; sub: string }> = {
    searching: { title: "looking for you...", sub: "face in the oval, bright even light" },
    aligning: { title: "almost", sub: "center your face and come a little closer" },
    locking: { title: "hold still...", sub: "capturing automatically" },
    captured: { title: "got it", sub: "" },
  };

  const locked = phase === "locking" || phase === "captured";

  return (
    <View style={styles.screen}>
      <Camera
        style={styles.camera}
        device="front"
        cameraFacing="front"
        isActive={phase !== "captured"}
        outputs={[photoOutput]}
        performanceMode="fast"
        autoMode={true}
        windowWidth={WINDOW.width}
        windowHeight={WINDOW.height}
        onFacesDetected={onFacesDetected}
        onError={() => {}}
      />

      <View pointerEvents="none" style={styles.maskContainer}>
        <View
          style={[styles.ovalHole, locked && { borderColor: "rgba(225, 29, 72, 0.5)" }]}
        />
      </View>
      <View pointerEvents="none" style={styles.ovalOutlineWrap}>
        <View
          style={[styles.ovalOutline, { borderColor: locked ? colors.primary : "rgba(255,255,255,0.85)" }]}
        />
      </View>

      <SafeAreaView style={styles.overlayContent} pointerEvents="box-none">
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} hitSlop={16}>
            <Text style={styles.closeText}>close</Text>
          </Pressable>
        </View>

        <View style={styles.bottomBox}>
          <Text style={styles.hintTitle}>{hints[phase].title}</Text>
          {hints[phase].sub !== "" && (
            <Text style={styles.hintSub}>{hints[phase].sub}</Text>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const OVAL_W = 260;
const OVAL_H = 340;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#14100E" },
  center: { justifyContent: "center" },
  camera: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  permissionTitle: {
    fontSize: 28,
    fontFamily: fonts.heading,
    color: "#FFF6F2",
    marginBottom: 12,
  },
  permissionSub: {
    fontSize: 15,
    fontFamily: fonts.body,
    color: "#D8CCC6",
    lineHeight: 22,
    marginBottom: 28,
  },
  maskContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  ovalHole: {
    width: OVAL_W,
    height: OVAL_H,
    borderRadius: OVAL_W,
    borderWidth: 900,
    borderColor: "rgba(16, 10, 8, 0.62)",
    marginTop: -20,
  },
  ovalOutlineWrap: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  ovalOutline: {
    width: OVAL_W,
    height: OVAL_H,
    borderRadius: OVAL_W,
    borderWidth: 3,
    marginTop: -20,
  },
  overlayContent: { flex: 1, justifyContent: "space-between" },
  topBar: { paddingHorizontal: 24, paddingTop: 8, alignItems: "flex-end" },
  closeText: { color: "#FFF6F2", fontSize: 15, fontFamily: fonts.medium },
  bottomBox: { alignItems: "center", paddingBottom: 44, gap: 6 },
  hintTitle: { color: "#FFF6F2", fontSize: 19, fontFamily: fonts.heading },
  hintSub: { color: "rgba(255, 246, 242, 0.78)", fontSize: 13, fontFamily: fonts.body },
});
