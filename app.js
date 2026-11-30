"use strict";

const $ = (id) => document.getElementById(id);
const scenarioSamples = {
  route: [
    ["12.9716, 77.5946", 1.0, 42],
    ["12.9719, 77.5950", 1.1, 44],
    ["12.9724, 77.5955", 0.9, 46],
    ["12.9729, 77.5962", 1.0, 48],
  ],
  crash: [
    ["12.9716, 77.5946", 1.0, 42],
    ["12.9719, 77.5950", 1.1, 44],
    ["12.9722, 77.5952", 4.8, 7],
    ["12.9722, 77.5952", 5.2, 0],
  ],
  dropout: [
    ["12.9716, 77.5946", 1.0, 42],
    ["12.9719, 77.5950", 1.1, 44],
    ["NO FIX", 0.9, 42],
    ["NO FIX", 1.0, 41],
  ],
};

const initialEvidence =
  '<div class="empty">Run a scenario to see how independent signals combine.</div>';
let scenarioTimer = null;

function timestamp() {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date());
}

function log(message) {
  const row = document.createElement("div");
  const time = document.createElement("time");
  const detail = document.createElement("span");

  row.className = "stream-row";
  time.textContent = timestamp();
  detail.textContent = message;
  row.append(time, detail);
  $("stream").prepend(row);
}

function setBadge(id, label, tone = "") {
  const badge = $(id);
  badge.textContent = label;
  badge.className = tone ? `badge ${tone}` : "badge";
}

function resetDashboard() {
  window.clearInterval(scenarioTimer);
  scenarioTimer = null;

  $("score").textContent = "—";
  $("scoreSub").textContent = "No active incident";
  $("vehicleState").textContent = "MOVING";
  $("accel").innerHTML = '1.0 <em>g</em>';
  $("gps").textContent = "12.9716, 77.5946";
  $("gpsSub").textContent = "Bengaluru · simulated";
  $("gateway").textContent = "CONNECTED";
  $("gateway").style.color = "var(--mint)";
  $("mapStatus").textContent = "ROUTE NORMAL";
  $("mapStatus").className = "badge green";
  setBadge("eventBadge", "IDLE");
  $("evidence").innerHTML = initialEvidence;
  $("review").textContent = "";
  $("verifyBtn").disabled = true;
  $("rejectBtn").disabled = true;
  $("crashPin").setAttribute("visibility", "hidden");
  $("routeLine").setAttribute("stroke", "#42d6ad");
  $("car").setAttribute("transform", "translate(300 227)");
}

function showIncidentEvidence() {
  $("vehicleState").textContent = "STOPPED";
  $("score").textContent = "0.94";
  $("scoreSub").textContent = "HIGH · review required";
  $("mapStatus").textContent = "POTENTIAL INCIDENT";
  $("mapStatus").className = "badge red";
  setBadge("eventBadge", "REVIEW REQUIRED", "red");
  $("crashPin").setAttribute("visibility", "visible");
  $("routeLine").setAttribute("stroke", "#ff6575");
  $("evidence").innerHTML = `
    <div class="signal"><b>IMU impact spike</b><small>Acceleration magnitude rose to 5.2 g</small><strong>STRONG</strong></div>
    <div class="signal"><b>Sudden speed loss</b><small>44 km/h → 0 km/h in simulated event</small><strong>STRONG</strong></div>
    <div class="signal warn"><b>Location stable after stop</b><small>Same GPS cell across consecutive samples</small><strong>SUPPORTING</strong></div>
    <div class="signal warn"><b>Visual evidence</b><small>No roadside image supplied in this demo</small><strong>ABSENT</strong></div>`;
  $("verifyBtn").disabled = false;
  $("rejectBtn").disabled = false;
  log("Fusion engine: potential incident, illustrative score 0.94. Human review requested.");
}

function showSignalLoss() {
  $("vehicleState").textContent = "SIGNAL LOST";
  $("score").textContent = "0.28";
  $("scoreSub").textContent = "LOW · connectivity issue";
  $("gateway").textContent = "BUFFERING";
  $("gateway").style.color = "var(--amber)";
  $("mapStatus").textContent = "SIGNAL INTERRUPTION";
  $("mapStatus").className = "badge amber";
  setBadge("eventBadge", "NO GPS FIX", "amber");
  $("evidence").innerHTML = `
    <div class="signal warn"><b>GPS fix missing</b><small>Location unavailable for 2 samples</small><strong>OBSERVED</strong></div>
    <div class="signal"><b>Impact signal normal</b><small>No crash-like acceleration spike</small><strong>NO</strong></div>
    <div class="signal"><b>Last known speed steady</b><small>Movement continuity is uncertain</small><strong>UNKNOWN</strong></div>
    <div class="fusion-note"><b>Signal loss is not crash evidence</b><span>Gateway buffers telemetry for later delivery.</span></div>`;
  log("Gateway: GPS fix lost. Last samples buffered; no crash evidence.");
}

function showNormalResult() {
  $("score").textContent = "0.03";
  $("scoreSub").textContent = "LOW · no anomaly";
  setBadge("eventBadge", "NO INCIDENT");
  $("evidence").innerHTML = `
    <div class="signal"><b>IMU within expected range</b><small>No impact-like acceleration observed</small><strong>NORMAL</strong></div>
    <div class="signal"><b>GPS movement continuous</b><small>Sequential positions and steady speed</small><strong>NORMAL</strong></div>
    <div class="signal"><b>Speed profile plausible</b><small>Gradual simulated variation</small><strong>NORMAL</strong></div>`;
  log("Fusion engine: routine movement; no incident raised.");
}

function finishScenario(scenario) {
  if (scenario === "crash") {
    showIncidentEvidence();
  } else if (scenario === "dropout") {
    showSignalLoss();
  } else {
    showNormalResult();
  }
}

function runScenario() {
  resetDashboard();
  const scenario = $("scenario").value;
  const samples = scenarioSamples[scenario];
  if (!samples) return;

  log(`ESP32 virtual node: scenario started (${scenario}).`);
  log("Pi gateway: validating telemetry and attaching location context.");

  let sampleIndex = 0;
  scenarioTimer = window.setInterval(() => {
    const [coordinates, acceleration, speed] = samples[sampleIndex];
    $("gps").textContent = coordinates;
    $("accel").innerHTML = `${acceleration.toFixed(1)} <em>g</em>`;
    $("vehicleState").textContent =
      speed === 0 ? "STOPPED" : coordinates === "NO FIX" ? "SIGNAL LOST" : "MOVING";
    $("gpsSub").textContent =
      coordinates === "NO FIX" ? "GPS unavailable · buffered" : "Bengaluru · simulated";
    $("car").setAttribute(
      "transform",
      `translate(${170 + sampleIndex * 72} ${260 - sampleIndex * 33})`,
    );
    log(`ESP32 → gateway: GPS ${coordinates}; IMU ${acceleration.toFixed(1)} g; speed ${speed} km/h.`);

    sampleIndex += 1;
    if (sampleIndex >= samples.length) {
      window.clearInterval(scenarioTimer);
      scenarioTimer = null;
      finishScenario(scenario);
    }
  }, 700);
}

function reviewIncident(action) {
  const message =
    action === "verify"
      ? "Verified by operator · escalation remains a separate authorised action."
      : "Dismissed by operator · retained as a simulated review outcome.";
  const logMessage =
    action === "verify"
      ? "Operator review: incident verified in simulation. No external alert sent."
      : "Operator review: alert dismissed in simulation.";

  $("review").textContent = message;
  log(logMessage);
}

$("runBtn").addEventListener("click", runScenario);
$("verifyBtn").addEventListener("click", () => reviewIncident("verify"));
$("rejectBtn").addEventListener("click", () => reviewIncident("dismiss"));
resetDashboard();
