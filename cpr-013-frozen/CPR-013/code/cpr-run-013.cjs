/****************************************************************************************
 * [GREEN] CPR-RUN-013 — FROZEN ARTIFACT
 * [GREEN] This file is sealed.
 * [GREEN] It does not execute. It testifies.
 ****************************************************************************************/

const FROZEN = true;

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const RUN_ID = "cpr-run-013";
const ROOT = process.cwd();
const DIR = path.join(ROOT, "logs", RUN_ID);

const logFile = path.join(DIR, "runtime.log");
const stateFile = path.join(DIR, "state.json");
const summaryFile = path.join(DIR, "summary.json");

/****************************************************************************************
 * [GREEN] FROZEN GUARD — HARD STOP
 * [GREEN] If FROZEN === true, NOTHING below executes.
 * [GREEN] No logs, no folders, no timers, no side effects.
 ****************************************************************************************/

if (FROZEN) {
  process.stdout.write(
    `[CPR] ${RUN_ID} — FROZEN ARTIFACT\n` +
    `No execution performed.\n` +
    `This file exists as an operational fossil.\n`
  );
  process.exit(0);
}

/****************************************************************************************
 * [GREEN] BELOW THIS LINE: OPERATIONAL CODE
 * [GREEN] This section NEVER RUNS while FROZEN === true
 * [GREEN] Editing this section breaks fossil status.
 ****************************************************************************************/

if (!fs.existsSync(DIR)) fs.mkdirSync(DIR, { recursive: true });

function log(msg) {
  const line = msg + "\n";
  process.stdout.write(line);
  fs.appendFileSync(logFile, line);
}

const cfg = JSON.parse(
  fs.readFileSync(path.join(__dirname, `budget-${RUN_ID}.json`), "utf-8")
);

let state = "DORMANT";
let history = [];
let recoveryStart = null;

function totalMemMb() {
  let out;
  try {
    out = execSync(
      "wmic process get WorkingSetSize /FORMAT:CSV",
      { encoding: "utf-8" }
    );
  } catch {
    return NaN;
  }

  return out
    .split("\n")
    .slice(1)
    .filter(line => line.includes(","))
    .reduce((sum, line) => {
      const parts = line.split(",").map(p => p.replace(/\r/g, "").trim());
      const raw = parts[parts.length - 1];
      const rss = parseInt(raw, 10);
      if (Number.isNaN(rss)) return sum;
      return sum + rss / 1024 / 1024;
    }, 0);
}

function avg(arr) {
  if (!arr.length) return null;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function loop() {
  const now = Date.now();
  const iso = new Date().toISOString();
  const mem = totalMemMb();

  if (mem < 500) {
    log(`[CPR] ${iso} INIT waiting-for-valid-mem mem=${mem.toFixed(0)}MB`);
    return;
  }

  const pressure = mem / cfg.memory_budget_mb;

  history.push({ t: now, p: pressure });
  history = history.filter(x => now - x.t <= cfg.avg_window_ms);

  const avgPressure = avg(history.map(x => x.p));

  if (state === "DORMANT" && pressure > cfg.entry_threshold) {
    state = "ACTIVE";
    recoveryStart = null;
    log(`[CPR] → ACTIVE`);
  }

  if (state === "ACTIVE" && pressure < cfg.exit_threshold) {
    state = "WITHDRAWN";
    recoveryStart = null;
    log(`[CPR] → WITHDRAWN`);
  }

  if (state === "WITHDRAWN") {
    if (pressure < cfg.recovery_threshold) {
      if (!recoveryStart) recoveryStart = now;

      if (now - recoveryStart >= cfg.recovery_window_ms) {
        state = "RECOVERED";
        history = [];
        recoveryStart = null;
        log(`[CPR] → RECOVERED (memory cleared)`);
      }
    } else {
      recoveryStart = null;
    }
  }

  if (state === "RECOVERED" && pressure > cfg.entry_threshold) {
    state = "ACTIVE";
    log(`[CPR] → ACTIVE (post-recovery)`);
  }

  log(
    `[CPR] ${iso} ${state} p=${pressure.toFixed(2)} avg=${avgPressure?.toFixed(2)}`
  );

  fs.writeFileSync(
    stateFile,
    JSON.stringify({ state, pressure, avgPressure }, null, 2)
  );

  fs.writeFileSync(
    summaryFile,
    JSON.stringify({ timestamp: iso, state, pressure, avgPressure }, null, 2)
  );
}

log(`[CPR] START ${RUN_ID}`);
setInterval(loop, cfg.loop_ms);