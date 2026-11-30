/* tests.js - common test suite (run: node tests.js)
 * Same 10 cases must be repeated by hand in the low-code version.
 */
var core = require("./tracker-core.js");
var TODAY = "2026-11-30";
var base = [];
var results = [];

function t(id, name, expected, fn) {
  var observed;
  try { observed = fn(); } catch (e) { observed = "EXCEPTION: " + e.message; }
  results.push({ id: id, name: name, expected: expected, observed: observed, pass: observed === expected });
}
function run(input, list) {
  var r = core.addTask(list || base, input, TODAY);
  return r.ok ? "ACCEPTED/" + r.task.status : "REJECTED/" + Object.keys(r.errors).join(",");
}

t("T1", "Normal task", "ACCEPTED/On track", function () { return run({ title: "Buy milk", dueDate: "2026-12-05", priority: "High" }); });
t("T2", "Title min boundary (3 chars)", "ACCEPTED/On track", function () { return run({ title: "abc", dueDate: "2026-12-10", priority: "Low" }); });
t("T3", "Title max boundary (60 chars)", "ACCEPTED/On track", function () { return run({ title: "a".repeat(60), dueDate: "2026-12-10", priority: "Low" }); });
t("T4", "Title too long (61 chars)", "REJECTED/title", function () { return run({ title: "a".repeat(61), dueDate: "2026-12-10", priority: "Low" }); });
t("T5", "Empty / whitespace title", "REJECTED/title", function () { return run({ title: "   ", dueDate: "2026-12-10", priority: "Low" }); });
t("T6", "Due date yesterday", "REJECTED/dueDate", function () { return run({ title: "Old task", dueDate: "2026-11-29", priority: "Low" }); });
t("T7", "Due date today", "ACCEPTED/Due today", function () { return run({ title: "Today task", dueDate: "2026-11-30", priority: "Medium" }); });
t("T8", "Due in 2 days (boundary of Due soon)", "ACCEPTED/Due soon", function () { return run({ title: "Soon task", dueDate: "2026-12-02", priority: "Medium" }); });
t("T9", "Invalid priority", "REJECTED/priority", function () { return run({ title: "Bad priority", dueDate: "2026-12-10", priority: "Urgent" }); });
t("T10", "Repeated operation: same title twice", "REJECTED/title", function () {
  var first = core.addTask([], { title: "Write report", dueDate: "2026-12-10", priority: "High" }, TODAY);
  return run({ title: "write  REPORT", dueDate: "2026-12-11", priority: "Low" }, first.tasks);
});

var failed = 0;
results.forEach(function (r) {
  if (!r.pass) failed++;
  console.log((r.pass ? "PASS " : "FAIL ") + r.id + " | " + r.name + " | expected=" + r.expected + " | observed=" + r.observed);
});
console.log("\n" + (results.length - failed) + "/" + results.length + " passed");
process.exit(failed ? 1 : 0);
