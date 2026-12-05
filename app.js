// UI, answer checking and progress for Corporate Finance Lab.
(function () {
  const TOPICS = window.CF_TOPICS;
  const TASKS = window.CF_TASKS;

  const PROGRESS_KEY = "cfl-progress-v1";
  const SAVE_KEY = "cfl-save";

  const $ = (id) => document.getElementById(id);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  let saveOn = localStorage.getItem(SAVE_KEY) === "on";
  let stats = saveOn ? loadStats() : emptyStats();
  let current = null; // { task, data, counted, solvedCounted, firstCheck }

  function emptyStats() {
    const s = {};
    Object.keys(TOPICS).forEach((t) => (s[t] = { attempts: 0, solved: 0, firstTry: 0 }));
    return s;
  }

  function loadStats() {
    try {
      const raw = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "null");
      if (!raw) return emptyStats();
      const s = emptyStats();
      Object.keys(s).forEach((t) => raw[t] && Object.assign(s[t], raw[t]));
      return s;
    } catch (e) {
      return emptyStats();
    }
  }

  function saveStats() {
    if (saveOn) localStorage.setItem(PROGRESS_KEY, JSON.stringify(stats));
  }

  function pool() {
    const level = Number($("level").value);
    const topic = $("topic").value;
    return TASKS.filter((t) => t.level <= level && (topic === "all" || t.topic === topic));
  }

  function el(tag, props, children) {
    const n = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (k === "text") n.textContent = v;
      else if (k === "class") n.className = v;
      else n.setAttribute(k, v);
    });
    (children || []).forEach((c) => n.appendChild(c));
    return n;
  }

  function newTask() {
    const p = pool();
    const area = $("task");
    if (!p.length) {
      area.replaceChildren(el("p", { text: "No tasks for this selection. Raise the level or pick another topic.", class: "muted" }));
      current = null;
      return;
    }
    const task = pick(p);
    current = { task, data: task.gen(), counted: false, solvedCounted: false, firstCheck: true };
    render();
  }

  function render() {
    const { task, data } = current;
    const fields = data.fields.map((f) =>
      el("label", { class: "field" }, [
        el("span", { text: `${f.label}${f.unit ? " (" + f.unit + ")" : ""}`, class: "field-label" }),
        el("input", { type: "text", inputmode: "decimal", id: "f-" + f.key, autocomplete: "off", "data-key": f.key, "data-dec": String(f.dec), placeholder: f.dec + " decimals" }),
      ])
    );
    const area = $("task");
    area.replaceChildren(
      el("p", { text: `${task.title} • ${TOPICS[task.topic]} • Level ${task.level}`, class: "meta" }),
      el("p", { text: data.text, class: "task-text" }),
      el("div", { class: "fields" }, fields),
      el("div", { class: "buttons" }, [
        el("button", { type: "button", id: "btn-check", class: "primary", text: "Check" }),
        el("button", { type: "button", id: "btn-hint", text: "Hint" }),
        el("button", { type: "button", id: "btn-solution", text: "Show solution" }),
      ]),
      el("p", { id: "feedback", class: "feedback", "aria-live": "polite" }),
      el("p", { id: "hint", class: "hint", hidden: "" , text: data.hint }),
      el("ol", { id: "solution", class: "solution", hidden: "" }, data.steps.map((s) => el("li", { text: s }))),
    );
    $("btn-check").addEventListener("click", check);
    $("btn-hint").addEventListener("click", () => toggle("hint"));
    $("btn-solution").addEventListener("click", showSolution);
    area.querySelector("input").focus();
  }

  function toggle(id) {
    const node = $(id);
    node.hidden = !node.hidden;
  }

  function check() {
    if (!current) return;
    const inputs = document.querySelectorAll("#task input[data-key]");
    const feedback = $("feedback");
    let allOk = true;
    let anyEmpty = false;
    const results = [];

    inputs.forEach((input) => {
      const raw = input.value.trim().replace(",", ".");
      input.classList.remove("ok", "bad");
      if (raw === "" || isNaN(Number(raw))) {
        anyEmpty = true;
        results.push(null);
        return;
      }
      const dec = Number(input.dataset.dec);
      const value = Number(raw);
      const exact = current.data.answers[input.dataset.key];
      const tol = 1.5 * Math.pow(10, -dec); // one unit in the last decimal, plus slack for rounding
      const ok = Math.abs(value - exact) <= tol;
      results.push(ok);
      input.classList.add(ok ? "ok" : "bad");
      if (!ok) allOk = false;
    });

    if (anyEmpty) {
      feedback.className = "feedback bad-text";
      feedback.textContent = "Enter a number in every field.";
      return;
    }

    const wasFirst = current.firstCheck;
    current.firstCheck = false;

    if (!current.counted) {
      current.counted = true;
      stats[current.task.topic].attempts += 1;
    }

    if (allOk) {
      feedback.className = "feedback ok-text";
      feedback.textContent = wasFirst ? "Correct, first try." : "Correct.";
      if (!current.solvedCounted) {
        current.solvedCounted = true;
        stats[current.task.topic].solved += 1;
        if (wasFirst) stats[current.task.topic].firstTry += 1;
      }
    } else {
      feedback.className = "feedback bad-text";
      feedback.textContent = "Not quite. Check the fields in red, or use the hint.";
    }

    saveStats();
    renderStats();
  }

  function showSolution() {
    if (!current) return;
    if (!current.counted) {
      current.counted = true;
      stats[current.task.topic].attempts += 1;
      saveStats();
      renderStats();
    }
    $("solution").hidden = false;
  }

  function renderStats() {
    const rows = Object.keys(TOPICS).map((t) => {
      const s = stats[t];
      return el("li", { text: `${TOPICS[t]}: ${s.solved} of ${s.attempts} solved, ${s.firstTry} on first try` });
    });
    const total = Object.values(stats).reduce(
      (a, s) => ({ attempts: a.attempts + s.attempts, solved: a.solved + s.solved, firstTry: a.firstTry + s.firstTry }),
      { attempts: 0, solved: 0, firstTry: 0 }
    );
    $("totals").textContent = `Solved ${total.solved} of ${total.attempts} • ${total.firstTry} on first try`;
    $("by-topic").replaceChildren(...rows);
  }

  function setSave(on) {
    saveOn = on;
    if (on) {
      localStorage.setItem(SAVE_KEY, "on");
      saveStats();
    } else {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem(PROGRESS_KEY);
      stats = emptyStats();
      renderStats();
    }
  }

  function init() {
    const topicSel = $("topic");
    topicSel.appendChild(el("option", { value: "all", text: "All topics" }));
    Object.entries(TOPICS).forEach(([k, v]) => topicSel.appendChild(el("option", { value: k, text: v })));

    $("level").addEventListener("change", newTask);
    topicSel.addEventListener("change", newTask);
    $("btn-new").addEventListener("click", newTask);
    $("save").checked = saveOn;
    $("save").addEventListener("change", (e) => setSave(e.target.checked));
    $("btn-reset").addEventListener("click", () => {
      if (!confirm("Reset all statistics?")) return;
      stats = emptyStats();
      saveStats();
      renderStats();
    });

    renderStats();
    newTask();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
