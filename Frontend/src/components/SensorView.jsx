import { useState, useMemo } from "react";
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
function makeChartOptions(param, areaLabel) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: `${param.label}${param.unit ? ` (${param.unit})` : ""} — 7 Day History`,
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
        ticks: { color: "#94a3b8", font: { size: 11 } },
        grid:  { color: "rgba(255,255,255,0.06)" },
      },
      y: {
        ticks: { color: "#94a3b8", font: { size: 11 } },
        grid:  { color: "rgba(255,255,255,0.06)" },
      },
    },
  };
}

function SensorView({ profileKey, activeArea }) {
  const [reloadKey, setReloadKey] = useState(0);

  // Determine which data to show
  const isHousehold = !activeArea || activeArea === "household";
  const areaLabel = isHousehold ? "Whole Household" : activeArea;

  // useMemo so we get stable data unless the user changes area / profile / reloads
  const data = useMemo(() => {
    if (isHousehold) return buildHouseholdData(profileKey);
    return buildAreaData(profileKey, activeArea);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileKey, activeArea, reloadKey]);

  return (
    <div className={s.sensorView}>
      {/* ── Header row ── */}
      <div className={s.header}>
        <h2 className={s.title}>
          📡 Sensor Data — <span className={s.areaName}>{areaLabel}</span>
        </h2>
        <button
          type="button"
          className={s.reloadBtn}
          onClick={() => setReloadKey((k) => k + 1)}
          title="Reload data (demo)"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 1 1 .908-.418A6 6 0 1 1 8 2z"/>
            <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466"/>
          </svg>
          Reload
        </button>
      </div>

      {/* ── Raw data cards row ── */}
      <div className={s.rawGrid}>
        {PARAMS.map((p) => (
          <div key={p.key} className={s.rawCard} style={{ borderTopColor: p.color }}>
            <span className={s.rawLabel}>{p.label}</span>
            <span className={s.rawValue} style={{ color: p.color }}>
              {data.raw[p.key]}
            </span>
            {p.unit && <span className={s.rawUnit}>{p.unit}</span>}
          </div>
        ))}
      </div>

      {/* ── Individual charts — one per parameter ── */}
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
                fill: true,
              },
            ],
          };

          return (
            <div key={p.key} className={s.chartCard} style={{ borderTopColor: p.color }}>
              <div className={s.chartInner}>
                <Line data={chartData} options={makeChartOptions(p, areaLabel)} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SensorView;
