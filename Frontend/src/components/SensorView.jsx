import { useState, useMemo, useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { buildAreaData, buildHouseholdData } from "../data/demoProfiles";
import s from "./sensorView.module.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// ── Parameter display metadata ──────────────────────────────────────────────
const PARAMS = [
  { key: "flowRate",  label: "Flow Rate",  unit: "L/min", color: "#3b82f6", bg: "rgba(59,130,246,0.15)" },
  { key: "pressure",  label: "Pressure",   unit: "bar",   color: "#8b5cf6", bg: "rgba(139,92,246,0.15)" },
  { key: "pH",        label: "pH",         unit: "",      color: "#10b981", bg: "rgba(16,185,129,0.15)" },
  { key: "turbidity", label: "Turbidity",  unit: "NTU",   color: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
  { key: "tds",       label: "TDS",        unit: "ppm",   color: "#ef4444", bg: "rgba(239,68,68,0.15)" },
];

// ── Reusable chart options builder ──────────────────────────────────────────
function makeChartOptions(param, subtitle) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: `${param.label}${param.unit ? ` (${param.unit})` : ""} — ${subtitle}`,
        color: "#f1f5f9",
        font: { size: 13, weight: "600" },
        padding: { bottom: 12 },
      },
      tooltip: {
        backgroundColor: "rgba(15,23,42,0.92)",
        titleColor: "#e2e8f0",
        bodyColor: "#cbd5e1",
        borderColor: "rgba(255,255,255,0.1)",
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => `${param.label}: ${ctx.parsed.y}${param.unit ? ` ${param.unit}` : ""}`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: "#94a3b8", font: { size: 11 }, maxRotation: 30, autoSkip: true },
        grid:  { color: "rgba(255,255,255,0.06)" },
      },
      y: {
        ticks: { color: "#94a3b8", font: { size: 11 } },
        grid:  { color: "rgba(255,255,255,0.06)" },
      },
    },
  };
}

function formatReadingTime(timestamp) {
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function buildLiveData(readings) {
  if (!readings || readings.length === 0) return null;

  const latest = readings[readings.length - 1];
  const raw = {
    flowRate:  latest.flowRate ?? null,
    pressure:  latest.pressure ?? null,
    pH:        latest.pH ?? null,
    turbidity: latest.turbidity ?? null,
    tds:       latest.tds ?? null,
  };

  const history = {
    labels: readings.map((r) => formatReadingTime(r.createdAt)),
    flowRate:  readings.map((r) => r.flowRate ?? null),
    pressure:  readings.map((r) => r.pressure ?? null),
    pH:        readings.map((r) => r.pH ?? null),
    turbidity: readings.map((r) => r.turbidity ?? null),
    tds:       readings.map((r) => r.tds ?? null),
  };

  return {
    raw,
    history,
    latestDeviceId: latest.deviceId,
    latestTimestamp: latest.createdAt,
    count: readings.length,
  };
}

function SensorView({ profileKey, activeArea, deviceId, onAuthError }) {
  const [reloadKey, setReloadKey] = useState(0);
  const [liveReadings, setLiveReadings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDemoMode = Boolean(profileKey);
  const isHousehold = !activeArea || activeArea === "household";
  const areaLabel = isHousehold ? "Whole Household" : activeArea;

  // ── Demo / guest data (unchanged behavior) ──
  const demoData = useMemo(() => {
    if (!isDemoMode) return null;
    if (isHousehold) return buildHouseholdData(profileKey);
    return buildAreaData(profileKey, activeArea);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDemoMode, isHousehold, profileKey, activeArea, reloadKey]);

  // ── Live API data (regular logged-in accounts only) ──
  useEffect(() => {
    if (isDemoMode) {
      setLiveReadings([]);
      setError("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchSensorData = async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({ limit: "30" });
        if (deviceId) {
          params.set("deviceId", deviceId);
        }

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/sensors/data?${params.toString()}`,
          {
            method: "GET",
            credentials: "include",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            onAuthError?.();
            return;
          }
          setError(result.message || "Failed to load sensor data.");
          setLiveReadings([]);
          return;
        }

        setLiveReadings(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error("Failed to fetch sensor data:", err);
        setError("Unable to reach the sensor API. Please try again.");
        setLiveReadings([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSensorData();

    return () => controller.abort();
  }, [isDemoMode, deviceId, reloadKey, onAuthError]);

  const liveData = useMemo(() => {
    if (isDemoMode) return null;
    return buildLiveData(liveReadings);
  }, [isDemoMode, liveReadings]);

  const data = isDemoMode ? demoData : liveData;
  const chartSubtitle = isDemoMode ? "7 Day History" : "Recent Readings";

  return (
    <div className={s.sensorView}>
      {/* ── Header row ── */}
      <div className={s.header}>
        <div className={s.titleGroup}>
          <h2 className={s.title}>
            📡 Sensor Data — <span className={s.areaName}>{areaLabel}</span>
          </h2>
          <div className={s.metaRow}>
            <span className={isDemoMode ? s.demoPill : s.livePill}>
              {isDemoMode ? "Demo Data" : "Live Hardware"}
            </span>
            {!isDemoMode && liveData && (
              <span className={s.metaText}>
                Device: <strong>{liveData.latestDeviceId}</strong> • Updated{" "}
                {formatReadingTime(liveData.latestTimestamp)} ({liveData.count}{" "}
                {liveData.count === 1 ? "reading" : "readings"})
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          className={s.reloadBtn}
          onClick={() => setReloadKey((k) => k + 1)}
          disabled={!isDemoMode && loading}
          title={isDemoMode ? "Reload data (demo)" : "Fetch latest sensor readings"}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 1 1 .908-.418A6 6 0 1 1 8 2z"/>
            <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466"/>
          </svg>
          {!isDemoMode && loading ? "Loading..." : "Reload"}
        </button>
      </div>

      {/* ── Live API states (regular accounts only) ── */}
      {!isDemoMode && loading && !data && (
        <div className={s.stateCard}>
          <p className={s.stateTitle}>Loading sensor readings…</p>
          <p className={s.stateText}>Fetching latest data from the backend API.</p>
        </div>
      )}

      {!isDemoMode && !loading && error && (
        <div className={`${s.stateCard} ${s.stateError}`}>
          <p className={s.stateTitle}>Could not load sensor data</p>
          <p className={s.stateText}>{error}</p>
        </div>
      )}

      {!isDemoMode && !loading && !error && !data && (
        <div className={s.stateCard}>
          <p className={s.stateTitle}>No sensor readings yet</p>
          <p className={s.stateText}>
            {deviceId
              ? `No readings recorded for ${areaLabel} (${deviceId}). Send readings to POST /api/sensors/data with deviceId "${deviceId}" to view charts here.`
              : "Send JSON readings from your ESP32/Arduino to POST /api/sensors/data to populate your live charts."}
          </p>
        </div>
      )}

      {/* ── Raw data cards + individual charts ── */}
      {data && (
        <>
          <div className={s.rawGrid}>
            {PARAMS.map((p) => (
              <div key={p.key} className={s.rawCard} style={{ borderTopColor: p.color }}>
                <span className={s.rawLabel}>{p.label}</span>
                <span className={s.rawValue} style={{ color: p.color }}>
                  {data.raw[p.key] !== null && data.raw[p.key] !== undefined
                    ? data.raw[p.key]
                    : "—"}
                </span>
                {p.unit && <span className={s.rawUnit}>{p.unit}</span>}
              </div>
            ))}
          </div>

          <div className={s.chartsGrid}>
            {PARAMS.map((p) => {
              const chartData = {
                labels: data.history.labels,
                datasets: [
                  {
                    label: p.label,
                    data: data.history[p.key],
                    borderColor: p.color,
                    backgroundColor: p.bg,
                    tension: 0.35,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    spanGaps: true,
                    fill: true,
                  },
                ],
              };

              return (
                <div key={p.key} className={s.chartCard} style={{ borderTopColor: p.color }}>
                  <div className={s.chartInner}>
                    <Line data={chartData} options={makeChartOptions(p, chartSubtitle)} />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default SensorView;
