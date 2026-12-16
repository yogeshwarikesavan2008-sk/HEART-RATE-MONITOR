import { createFileRoute } from "@tanstack/react-router";
import { Heart, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { MIN_TAPS, addTap, computeBpm, summarize, zoneFor, type Zone } from "@/lib/heart-rate";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Heart Rate Monitor — measure your pulse in seconds" },
      {
        name: "description",
        content:
          "Tap along with your pulse to measure your heart rate, see if it is in the normal resting range and keep a list of your readings.",
      },
      { property: "og:title", content: "Heart Rate Monitor" },
      {
        property: "og:description",
        content: "Tap along with your pulse to measure your heart rate in seconds.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Reading = { id: number; bpm: number; time: string };

const ZONES: Record<Zone, { label: string; note: string; text: string; dot: string }> = {
  low: {
    label: "Low",
    note: "Below the usual resting range of 60–100.",
    text: "text-zone-low",
    dot: "bg-zone-low",
  },
  normal: {
    label: "Normal",
    note: "Within the usual resting range of 60–100.",
    text: "text-zone-normal",
    dot: "bg-zone-normal",
  },
  high: {
    label: "High",
    note: "Above the usual resting range of 60–100.",
    text: "text-zone-high",
    dot: "bg-zone-high",
  },
};

function Index() {
  const [taps, setTaps] = useState<number[]>([]);
  const [tapCount, setTapCount] = useState(0);
  const [readings, setReadings] = useState<Reading[]>([]);

  const bpm = computeBpm(taps);
  const zone = bpm === null ? null : ZONES[zoneFor(bpm)];
  const stats = summarize(readings.map((r) => r.bpm));
  const tapsLeft = Math.max(0, MIN_TAPS - taps.length);

  const tap = () => {
    const now = performance.now();
    setTaps((prev) => addTap(prev, now));
    setTapCount((n) => n + 1);
  };

  const save = () => {
    if (bpm === null) return;
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setReadings((prev) => [{ id: Date.now(), bpm, time }, ...prev]);
    setTaps([]);
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-6">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-pulse">
          <Heart className="size-5 fill-primary-foreground text-primary-foreground" />
        </span>
        <h1 className="truncate font-display text-xl font-bold tracking-tight">
          Heart Rate Monitor
        </h1>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-5 pb-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <section className="flex flex-col items-center rounded-3xl border border-border bg-card px-6 py-10 text-center">
          <p className="max-w-sm text-sm text-muted-foreground">
            Find your pulse on your wrist or neck, then tap the heart on every beat.
          </p>

          <button
            key={tapCount}
            type="button"
            onClick={tap}
            aria-label="Tap on each beat"
            className="animate-beat bg-pulse shadow-pulse mt-8 flex size-56 touch-manipulation select-none flex-col items-center justify-center rounded-full text-primary-foreground outline-hidden focus-visible:ring-4 focus-visible:ring-ring sm:size-64"
          >
            <Heart className="size-16 fill-primary-foreground" />
            <span className="mt-2 text-sm font-semibold uppercase tracking-widest">Tap</span>
          </button>

          <svg
            viewBox="0 0 300 40"
            className="mt-8 h-10 w-full max-w-sm text-primary-glow"
            aria-hidden="true"
          >
            <path
              key={tapCount}
              className={tapCount > 0 ? "animate-trace" : undefined}
              pathLength={1}
              d="M0 20h100l10-6 10 6h10l8-18 12 34 8-16h12l10-8 10 8h100"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div className="mt-6" aria-live="polite">
            <p className="font-mono text-7xl font-bold leading-none tabular-nums sm:text-8xl">
              <span data-testid="bpm">{bpm ?? "--"}</span>
              <span className="ml-2 font-sans text-lg font-medium text-muted-foreground">BPM</span>
            </p>
            {zone ? (
              <p className={`mt-4 text-base font-semibold ${zone.text}`}>
                {zone.label}
                <span className="block text-sm font-normal text-muted-foreground">
                  {zone.note}
                </span>
              </p>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                {taps.length === 0
                  ? "Waiting for your first tap"
                  : `Keep going — ${tapsLeft} more ${tapsLeft === 1 ? "tap" : "taps"}`}
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={save} disabled={bpm === null}>
              Save reading
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => setTaps([])}
              disabled={taps.length === 0}
            >
              <RotateCcw /> Start over
            </Button>
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                ["Lowest", stats?.min],
                ["Average", stats?.avg],
                ["Highest", stats?.max],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-border bg-card p-4">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
                <p className="mt-2 font-mono text-3xl font-bold tabular-nums">{value ?? "--"}</p>
              </div>
            ))}
          </div>

          <div className="flex-1 rounded-3xl border border-border bg-card p-6">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <h2 className="truncate font-display text-lg font-bold">Readings</h2>
              {readings.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => setReadings([])}>
                  <Trash2 /> Clear
                </Button>
              )}
            </div>

            {readings.length === 0 ? (
              <p className="mt-6 text-sm text-muted-foreground">
                Saved readings appear here. They are cleared when you close the app.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {readings.map((r) => {
                  const z = ZONES[zoneFor(r.bpm)];
                  return (
                    <li
                      key={r.id}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className={`size-2.5 shrink-0 rounded-full ${z.dot}`} />
                        <span className="font-mono text-xl font-semibold tabular-nums">
                          {r.bpm}
                        </span>
                        <span className={`truncate text-sm ${z.text}`}>{z.label}</span>
                      </div>
                      <span className="shrink-0 text-sm text-muted-foreground">{r.time}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            This app gives an estimate for general wellness and is not a medical device. Talk to a
            doctor about any concerns.
          </p>
        </section>
      </main>
    </div>
  );
}
