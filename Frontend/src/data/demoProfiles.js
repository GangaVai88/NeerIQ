// ──────────────────────────────────────────────────────────────────────────────
// Demo / dummy profiles and their sensor data
// ──────────────────────────────────────────────────────────────────────────────

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Helper – small random jitter around a base value
const jitter = (base, range) =>
  +(base + (Math.random() * range * 2 - range)).toFixed(2);

// ── Area-specific raw data generators (deterministic-ish for demo) ──────────

function buildAreaData(profile, area) {
  // Base values per area so they look realistic
  const bases = {
    Kitchen:       { flowRate: 6.5,  pressure: 2.2,  pH: 7.1,  turbidity: 1.4, tds: 310 },
    Bathroom:      { flowRate: 9.2,  pressure: 2.5,  pH: 7.0,  turbidity: 1.2, tds: 295 },
    Garden:        { flowRate: 12.0, pressure: 1.8,  pH: 6.9,  turbidity: 2.1, tds: 340 },
    "Overhead Tank": { flowRate: 0.0,  pressure: 3.0,  pH: 7.2,  turbidity: 0.9, tds: 280 },
  };

  const b = bases[area] || bases.Kitchen;

  // Current "live" raw reading
  const raw = {
    flowRate:  jitter(b.flowRate, 1),
    pressure:  jitter(b.pressure, 0.3),
    pH:        jitter(b.pH, 0.15),
    turbidity: jitter(b.turbidity, 0.3),
    tds:       Math.round(jitter(b.tds, 20)),
  };

  // 7-day history
  const history = {
    labels: DAYS,
    flowRate:  DAYS.map(() => jitter(b.flowRate, 1.5)),
    pressure:  DAYS.map(() => jitter(b.pressure, 0.4)),
    pH:        DAYS.map(() => jitter(b.pH, 0.2)),
    turbidity: DAYS.map(() => jitter(b.turbidity, 0.5)),
    tds:       DAYS.map(() => Math.round(jitter(b.tds, 25))),
  };

  // ── Inject anomalies per requirement ──
  // Rohan  → TDS high peak on Wednesday in Bathroom
  if (profile === "rohan" && area === "Bathroom") {
    history.tds[2] = 680; // Wed spike
  }
  // Ragini → pH low peak on Friday in Kitchen
  if (profile === "ragini" && area === "Kitchen") {
    history.pH[4] = 4.8; // Fri dip
  }

  return { raw, history };
}

// ── Build whole-household data by averaging / summing area data ──────────────

function buildHouseholdData(profile) {
  const areas = ["Kitchen", "Bathroom", "Garden", "Overhead Tank"];
  const allArea = areas.map((a) => buildAreaData(profile, a));

  // Current raw: flow sums, rest averages
  const raw = {
    flowRate:  +(allArea.reduce((s, a) => s + a.raw.flowRate, 0)).toFixed(2),
    pressure:  +(allArea.reduce((s, a) => s + a.raw.pressure, 0) / allArea.length).toFixed(2),
    pH:        +(allArea.reduce((s, a) => s + a.raw.pH, 0) / allArea.length).toFixed(2),
    turbidity: +(allArea.reduce((s, a) => s + a.raw.turbidity, 0) / allArea.length).toFixed(2),
    tds:       Math.round(allArea.reduce((s, a) => s + a.raw.tds, 0) / allArea.length),
  };

  // 7-day history: same approach per day
  const history = {
    labels: DAYS,
    flowRate:  DAYS.map((_, i) => +(allArea.reduce((s, a) => s + a.history.flowRate[i], 0)).toFixed(2)),
    pressure:  DAYS.map((_, i) => +(allArea.reduce((s, a) => s + a.history.pressure[i], 0) / allArea.length).toFixed(2)),
    pH:        DAYS.map((_, i) => +(allArea.reduce((s, a) => s + a.history.pH[i], 0) / allArea.length).toFixed(2)),
    turbidity: DAYS.map((_, i) => +(allArea.reduce((s, a) => s + a.history.turbidity[i], 0) / allArea.length).toFixed(2)),
    tds:       DAYS.map((_, i) => Math.round(allArea.reduce((s, a) => s + a.history.tds[i], 0) / allArea.length)),
  };

  return { raw, history };
}

// ── Exported profile objects ────────────────────────────────────────────────

export const DEMO_PROFILES = {
  rohan: {
    username: "Rohan",
    email: "rohan@neeriq.demo",
    dateCreated: "2026-08-15",
  },
  ragini: {
    username: "Ragini",
    email: "ragini@neeriq.demo",
    dateCreated: "2026-09-02",
  },
};

export { buildAreaData, buildHouseholdData };

