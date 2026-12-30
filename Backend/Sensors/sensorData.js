const crypto = require("crypto");
const SensorData = require("../models/sensorData");

const NUMERIC_FIELDS = ["flowRate", "pressure", "pH", "turbidity", "tds"];

// Optional API key check for ESP32/Arduino ingestion.
// Enforced only when SENSOR_API_KEY is configured in environment variables.
const isValidApiKey = (req) => {
  const configuredKey = process.env.SENSOR_API_KEY;
  if (!configuredKey) return true;

  const providedKey = req.headers["x-api-key"];
  if (typeof providedKey !== "string") return false;

  const expectedBuf = Buffer.from(configuredKey, "utf8");
  const providedBuf = Buffer.from(providedKey, "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
};

// POST /api/sensors/data — public hardware ingestion endpoint (optional x-api-key)
const createSensorData = async (req, res, next) => {
  try {
    if (!isValidApiKey(req)) {
      return res.status(401).json({ message: "Invalid or missing x-api-key." });
    }

    const { deviceId } = req.body || {};

    if (typeof deviceId !== "string" || !deviceId.trim()) {
      return res
        .status(400)
        .json({ message: "deviceId is required and must be a non-empty string." });
    }

    const reading = { deviceId: deviceId.trim() };

    for (const field of NUMERIC_FIELDS) {
      const value = req.body[field];
      if (value === undefined || value === null || value === "") continue;

      const parsed = Number(value);
      if (!Number.isFinite(parsed)) {
        return res
          .status(400)
          .json({ message: `${field} must be a valid number.` });
      }
      reading[field] = parsed;
    }

    const savedReading = await SensorData.create(reading);

    return res.status(201).json({
      message: "Sensor data recorded successfully.",
      data: savedReading,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/sensors/data — fetch recent readings for Chart.js dashboard
const getSensorData = async (req, res, next) => {
  try {
    const { deviceId, limit } = req.query;

    const filter = {};
    if (typeof deviceId === "string" && deviceId.trim()) {
      filter.deviceId = deviceId.trim();
    }

    const parsedLimit = Number.parseInt(limit, 10);
    const safeLimit = Number.isFinite(parsedLimit)
      ? Math.min(Math.max(parsedLimit, 1), 200)
      : 50;

    // Fetch newest first, then reverse so Chart.js plots oldest -> newest
    const recentReadings = await SensorData.find(filter)
      .sort({ createdAt: -1 })
      .limit(safeLimit)
      .lean();

    const readings = recentReadings.reverse();

    return res.status(200).json({
      message: "Sensor data fetched successfully.",
      count: readings.length,
      data: readings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createSensorData, getSensorData };
