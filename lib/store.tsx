import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Metrics } from "./analysis";

export interface ScanRecord {
  scanNumber: number;
  dateIso: string;
  seed: number;
  metrics: Metrics;
}

interface AppState {
  onboarded: boolean;
  scans: ScanRecord[];
  // Routine step check-offs, keyed by local date (YYYY-MM-DD) →
  // list of checked step ids like "am-cleanser".
  checks: Record<string, string[]>;
}

interface StoreValue extends AppState {
  hydrated: boolean;
  completeOnboarding: () => void;
  addScan: (record: ScanRecord) => void;
  toggleCheck: (stepId: string) => void;
  reset: () => void;
}

const KEY = "glowcheck.state.v1";
const EMPTY: AppState = { onboarded: false, scans: [], checks: {} };

export function todayKey(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(EMPTY);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...EMPTY, ...JSON.parse(raw) });
      })
      .finally(() => setHydrated(true));
  }, []);

  const persist = useCallback((next: AppState) => {
    setState(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const completeOnboarding = useCallback(
    () => persist({ ...state, onboarded: true }),
    [state, persist]
  );

  const addScan = useCallback(
    (record: ScanRecord) => persist({ ...state, scans: [...state.scans, record] }),
    [state, persist]
  );

  const toggleCheck = useCallback(
    (stepId: string) => {
      const key = todayKey();
      const today = state.checks[key] ?? [];
      const next = today.includes(stepId)
        ? today.filter((s) => s !== stepId)
        : [...today, stepId];
      persist({ ...state, checks: { ...state.checks, [key]: next } });
    },
    [state, persist]
  );

  const reset = useCallback(() => {
    persist(EMPTY);
    AsyncStorage.removeItem(KEY).catch(() => {});
  }, [persist]);

  return (
    <StoreContext.Provider
      value={{ ...state, hydrated, completeOnboarding, addScan, toggleCheck, reset }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider");
  return value;
}

export function streakDays(scans: ScanRecord[]): number {
  if (scans.length === 0) return 0;
  const first = new Date(scans[0].dateIso).getTime();
  return Math.max(1, Math.floor((Date.now() - first) / 86400000) + 1);
}

export function daysUntilNextScan(scans: ScanRecord[]): number {
  if (scans.length === 0) return 0;
  const last = new Date(scans[scans.length - 1].dateIso).getTime();
  const elapsed = Math.floor((Date.now() - last) / 86400000);
  return Math.max(0, 7 - elapsed);
}
