/* review-repro.js - reproduces candidate findings from the agentic code review.
 * Run: node review-repro.js   (prints what the code does for each candidate)
 */
var core = require("./tracker-core.js");
var TODAY = "2026-11-30";
function show(id, label, fn) {
  var out;
  try { out = fn(); } catch (e) { out = "EXCEPTION: " + e.message; }
  console.log(id + " | " + label + " -> " + out);
}
function res(r) { return r.ok ? "ACCEPTED (" + JSON.stringify(r.task) + ")" : "REJECTED " + JSON.stringify(r.errors); }

show("F1", "title = 3 zero-width spaces", function () {
  return res(core.addTask([], { title: "\u200b\u200b\u200b", dueDate: "2026-12-10", priority: "Low" }, TODAY));
});
show("F2", "duplicate via Unicode normalization (cafe + accent: composed vs decomposed)", function () {
  var a = core.addTask([], { title: "caf\u00e9 meeting", dueDate: "2026-12-10", priority: "Low" }, TODAY);
  return res(core.addTask(a.tasks, { title: "cafe\u0301 meeting", dueDate: "2026-12-11", priority: "Low" }, TODAY));
});
show("F3", "status after 5 days pass (task due 2026-12-02 added on 2026-11-30)", function () {
  var a = core.addTask([], { title: "Stale status", dueDate: "2026-12-02", priority: "Low" }, TODAY);
  return "stored status=" + a.task.status + " | real status on 2026-12-05=" + core.computeStatus("2026-12-02", "2026-12-05");
});
show("F4", "invalid 'today' argument = 'garbage'", function () {
  return res(core.addTask([], { title: "Garbage today", dueDate: "2020-01-01", priority: "Low" }, "garbage"));
});
show("F5", "XSS payload in title (core only; DOM rendering checked by code inspection)", function () {
  return res(core.addTask([], { title: "<img src=x onerror=alert(1)>", dueDate: "2026-12-10", priority: "Low" }, TODAY));
});
show("F6", "title passed as object", function () {
  return res(core.addTask([], { title: {}, dueDate: "2026-12-10", priority: "Low" }, TODAY));
});
show("F7", "10 MB title: time to reject", function () {
  var big = "a ".repeat(5 * 1024 * 1024);
  var t0 = Date.now();
  var r = core.addTask([], { title: big, dueDate: "2026-12-10", priority: "Low" }, TODAY);
  return (r.ok ? "ACCEPTED" : "REJECTED") + " in " + (Date.now() - t0) + " ms";
});
