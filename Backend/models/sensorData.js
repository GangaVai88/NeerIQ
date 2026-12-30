const mongoose = require("mongoose");

const sensorDataSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: true,
      trim: true,
    },
    flowRate: {
      type: Number,
    },
    pressure: {
      type: Number,
    },
    pH: {
      type: Number,
    },
    turbidity: {
      type: Number,
    },
    tds: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

sensorDataSchema.index({ deviceId: 1, createdAt: -1 });
sensorDataSchema.index({ createdAt: -1 });

const SensorData = mongoose.model("SensorData", sensorDataSchema);

module.exports = SensorData;
