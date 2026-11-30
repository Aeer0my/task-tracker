/* tracker-core.js
 * Pure logic for the "Add task" feature: validation + status calculation.
 * No DOM access here, so it can be tested in Node and reused by the UI.
 */
(function (root) {
  "use strict";

  var PRIORITIES = ["Low", "Medium", "High"];
  var TITLE_MIN = 3;
  var TITLE_MAX = 60;
  var SOON_DAYS = 2;

  // ---------- date helpers (dates are plain "YYYY-MM-DD" strings) ----------
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var dt = new Date(Date.UTC(y, mo - 1, d));
    // reject impossible dates such as 2026-02-30
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return dt;
  }

  function daysBetween(fromStr, toStr) {
    var a = parseDate(fromStr), b = parseDate(toStr);
    if (!a || !b) throw new Error("daysBetween: invalid date (" + fromStr + ", " + toStr + ")");
    return Math.round((b - a) / 86400000);
  }

  function todayString() {
    var n = new Date();
    var p = function (x) { return String(x).padStart(2, "0"); };
    return n.getFullYear() + "-" + p(n.getMonth() + 1) + "-" + p(n.getDate());
  }

  // Normalizes a title: non-strings become "", Unicode NFC, invisible/zero-width
  // characters removed, control characters and whitespace runs collapsed to one space.
  function cleanTitle(raw) {
    if (typeof raw !== "string") return "";
    return raw
      .normalize("NFC")
      .replace(/[\u200b-\u200f\u2060\ufeff\u202a-\u202e]/g, "")
      .replace(/[\u0000-\u001f\u007f-\u009f\s]+/g, " ")
      .trim();
  }

  // ---------- 1. input validation ----------
  // input: { title, dueDate, priority }, ctx: { today, existingTasks }
  // returns { ok: boolean, errors: { field: message }, clean: {...} }
  function validateTask(input, ctx) {
    input = input || {};
    ctx = ctx || {};
    var today = ctx.today || todayString();
    var existing = ctx.existingTasks || [];
    var errors = {};

    var title = cleanTitle(input.title);
    if (title.length < TITLE_MIN) {
      errors.title = title.length === 0
        ? "Enter a task title."
        : "Title must be at least " + TITLE_MIN + " characters.";
    } else if (title.length > TITLE_MAX) {
      errors.title = "Title must be at most " + TITLE_MAX + " characters.";
    }

    var due = String(input.dueDate == null ? "" : input.dueDate).trim();
    if (!due) {
      errors.dueDate = "Choose a due date.";
    } else if (!parseDate(due)) {
      errors.dueDate = "Use a real date in YYYY-MM-DD format.";
    } else if (daysBetween(today, due) < 0) {
      errors.dueDate = "Due date cannot be in the past.";
    }

    if (PRIORITIES.indexOf(input.priority) === -1) {
      errors.priority = "Priority must be Low, Medium or High.";
    }

    if (!errors.title) {
      var key = title.toLowerCase();
      for (var i = 0; i < existing.length; i++) {
        if (existing[i].title.toLowerCase() === key) {
          errors.title = "A task with this title already exists.";
          break;
        }
      }
    }

    return {
      ok: Object.keys(errors).length === 0,
      errors: errors,
      clean: { title: title, dueDate: due, priority: input.priority }
    };
  }

  // ---------- 2. core logic ----------
  function computeStatus(dueDate, today) {
    var diff = daysBetween(today || todayString(), dueDate);
    if (diff < 0) return "Overdue";
    if (diff === 0) return "Due today";
    if (diff <= SOON_DAYS) return "Due soon";
    return "On track";
  }

  // returns { ok, errors, tasks, task }; never mutates the list passed in
  function addTask(tasks, input, today) {
    today = today || todayString();
    var v = validateTask(input, { today: today, existingTasks: tasks });
    if (!v.ok) return { ok: false, errors: v.errors, tasks: tasks, task: null };
    var task = {
      id: tasks.length + 1,
      title: v.clean.title,
      dueDate: v.clean.dueDate,
      priority: v.clean.priority,
      status: computeStatus(v.clean.dueDate, today)
    };
    return { ok: true, errors: {}, tasks: tasks.concat([task]), task: task };
  }

  var api = {
    PRIORITIES: PRIORITIES, TITLE_MIN: TITLE_MIN, TITLE_MAX: TITLE_MAX, SOON_DAYS: SOON_DAYS,
    validateTask: validateTask, computeStatus: computeStatus, addTask: addTask,
    todayString: todayString, daysBetween: daysBetween
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.TrackerCore = api;
})(typeof window !== "undefined" ? window : this);
