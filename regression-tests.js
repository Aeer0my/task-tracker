/* regression-tests.js - tests added after the agentic code review (run: node regression-tests.js) */
var core = require("./tracker-core.js");
var TODAY = "2026-11-30", fails = 0;
function check(id, label, cond) { if (!cond) fails++; console.log((cond ? "PASS " : "FAIL ") + id + " | " + label); }
function add(list, input, today) { return core.addTask(list, input, today || TODAY); }

check("R1", "F1: zero-width-only title is rejected",
  !add([], { title: "\u200b\u200b\u200b", dueDate: "2026-12-10", priority: "Low" }).ok);
var a = add([], { title: "caf\u00e9 meeting", dueDate: "2026-12-10", priority: "Low" });
check("R2", "F2: composed vs decomposed accent counts as duplicate",
  !add(a.tasks, { title: "cafe\u0301 meeting", dueDate: "2026-12-11", priority: "Low" }).ok);
var threw = false;
try { add([], { title: "Garbage today", dueDate: "2020-01-01", priority: "Low" }, "garbage"); } catch (e) { threw = true; }
check("R3", "F4: invalid 'today' throws instead of accepting a past date", threw);
check("R4", "F6: non-string title is rejected",
  !add([], { title: {}, dueDate: "2026-12-10", priority: "Low" }).ok);
check("R5", "no regression: normal task still accepted",
  add([], { title: "Buy milk", dueDate: "2026-12-05", priority: "High" }).ok);
console.log("\n" + fails + " failed");
process.exit(fails ? 1 : 0);
