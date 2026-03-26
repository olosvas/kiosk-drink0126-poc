/**
 * YF-S301 Flow Sensor Pulse Counter (Raspberry Pi)
 *
 * Wiring (typical):
 * - Sensor VCC -> 5V (or per module spec)
 * - Sensor GND -> GND
 * - Sensor Signal -> GPIO17 (physical pin 11)
 *
 * Notes:
 * - This script uses the `onoff` library and edge interrupts.
 * - It increments a pulse counter on each detected rising edge.
 * - It logs the total pulse count every second.
 */

const { Gpio } = require("onoff");

// BCM GPIO numbering: 17 means GPIO17 (physical pin 11).
const FLOW_SENSOR_GPIO = 17;

// Keep total pulses detected since script start.
let totalPulses = 0;

// Create GPIO input:
// - "in"       => configure pin as input
// - "rising"   => trigger callback on low->high transitions (pulse edges)
// - { debounceTimeout: 2 } helps suppress very short signal noise (milliseconds)
const flowSensor = new Gpio(FLOW_SENSOR_GPIO, "in", "rising", {
  debounceTimeout: 2,
});

// Watch for edge interrupts from the sensor signal.
flowSensor.watch((err, value) => {
  if (err) {
    // GPIO errors should be visible immediately for troubleshooting.
    console.error("GPIO watch error:", err);
    return;
  }

  // For "rising" edge, value is typically 1.
  // We still check explicitly to avoid accidental double counting.
  if (value === 1) {
    totalPulses += 1;
  }
});

// Log running total once per second.
const loggerInterval = setInterval(() => {
  console.log(`[${new Date().toISOString()}] Total pulses: ${totalPulses}`);
}, 1000);

// Graceful shutdown so GPIO is released properly on Ctrl+C / process stop.
function cleanupAndExit() {
  clearInterval(loggerInterval);
  flowSensor.unwatchAll();
  flowSensor.unexport();
  process.exit(0);
}

process.on("SIGINT", cleanupAndExit);
process.on("SIGTERM", cleanupAndExit);

