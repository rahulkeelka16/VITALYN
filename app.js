// Shown as buttons; every other symptom is found by typing.
const COMMON = ["fever","cough","runnynose","sorethroat","headache","stomachpain","nausea","diarrhoea","heartburn","bodyache","tired","backpain"];
const state = { step: 0, symptoms: [], query: "", days: null, cause: null, flags: [], risk: false };
let lang = 0;
const $ = s => document.querySelector(s);
const tr = k => (T[k] ? T[k][lang] : "");

function el(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) node.setAttribute(k, v === true ? "" : v);
  }
  node.append(...kids.filter(Boolean));
  return node;
}

function chip(label, on, onclick, id) {
  return el("button", { type: "button", class: "chip", "aria-pressed": String(on), onclick, id }, label);
}

function toggle(list, value) {
  const i = list.indexOf(value);
  i < 0 ? list.push(value) : list.splice(i, 1);
}

// Re-render and keep keyboard focus on the control that was used.
function refresh() {
  const id = document.activeElement && document.activeElement.id;
  render();
  if (id && document.getElementById(id)) document.getElementById(id).focus({ preventScroll: true });
}

function go(step) {
  state.step = step;
  render();
  $("#wizard h2").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

const notice = (kind, title, text) =>
  el("div", { class: "notice " + kind, role: "alert" }, el("strong", {}, tr(title)), el("p", {}, tr(text)));

function safetyNotices() {
  const out = [];
  if (Engine.crisis(state.query)) out.push(notice("urgent", "crisisT", "crisisD"));
  if (state.flags.length || Engine.redFlags(state.query).length) out.push(notice("urgent", "urgentT", "urgentD"));
  if (state.symptoms.includes("lowerbelly") || Engine.lowBelly(state.query)) {
    out.push(notice("warn", "sideT", "sideD"));
    out[out.length - 1].append(el("a", { href: "https://medlineplus.gov/appendicitis.html", target: "_blank", rel: "noopener" }, tr("readMore")));
  }
  return out;
}

function suggestions() {
  const box = $("#suggest"), alerts = $("#alerts");
  alerts.replaceChildren(...safetyNotices());
  box.replaceChildren();
  if (!state.query.trim()) return;
  const all = [...new Set([...Decode.read(state.query).symptoms, ...Engine.search(state.query)])];
  const found = all.filter(id => !state.symptoms.includes(id));
  if (found.length) {
    box.append(el("b", {}, tr("matches")), ...found.slice(0, 6).map(id =>
      chip("+ " + SYMPTOMS[id].label[lang], false, () => { toggle(state.symptoms, id); render(); $("#search").focus(); })));
  } else if (!all.length && !alerts.children.length) {
    box.append(el("p", {}, tr("noMatch")), lookUp(state.query));
  }
}

// For anything the rules do not cover: the person can look it up at the source.
const lookUp = words => el("a", { class: "btn ghost", target: "_blank", rel: "noopener",
  href: "https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&query=" + encodeURIComponent(words.slice(0, 200)) }, tr("lookUp"));

const views = [
  () => [
    el("h2", { tabindex: "-1" }, tr("q1")),
    el("p", {}, tr("q1h")),
    el("input", { id: "search", type: "search", autocomplete: "off", value: state.query, placeholder: tr("searchPh"), "aria-label": tr("q1"),
      oninput: e => { state.query = e.target.value; suggestions(); updateNext(); },
      // Enter adds the best match.
      onkeydown: e => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        const id = [...Decode.read(state.query).symptoms, ...Engine.search(state.query)].find(i => !state.symptoms.includes(i));
        if (!id) return;
        state.symptoms.push(id); render(); $("#search").focus();
      } }),
    el("div", { id: "alerts" }),
    el("div", { id: "suggest", class: "chips", "aria-live": "polite" }),
    el("p", {}, el("b", {}, tr("commonT"))),
    el("div", { class: "chips" }, ...[...COMMON, ...state.symptoms.filter(id => !COMMON.includes(id))].map(id =>
      chip(SYMPTOMS[id].label[lang], state.symptoms.includes(id), () => { toggle(state.symptoms, id); refresh(); }, "s-" + id))),
    el("p", { class: "selected" }, el("b", {}, tr("selected") + ": "),
      state.symptoms.map(id => SYMPTOMS[id].label[lang]).join(", ") || tr("none"))
  ],
  () => [
    el("h2", { tabindex: "-1" }, tr("q2")),
    el("div", { class: "options" }, ...[0, 1, 2, 3].map(i =>
      chip(tr("d" + i), state.days === i, () => { state.days = i; refresh(); }, "d" + i)))
  ],
  () => [
    el("h2", { tabindex: "-1" }, tr("q3")),
    el("div", { class: "options" }, ...causesFor(state.symptoms).map(c =>
      chip(tr("c_" + c), state.cause === c, () => { state.cause = c; refresh(); }, "c-" + c)))
  ],
  () => [
    el("h2", { tabindex: "-1" }, tr("q4")),
    el("div", { class: "options" }, ...flagsFor(state.symptoms).map(f =>
      chip(tr("r_" + f), state.flags.includes(f), () => { toggle(state.flags, f); refresh(); }, "r-" + f))),
    el("label", { class: "check" }, el("input", { id: "risk", type: "checkbox", checked: state.risk,
      onchange: e => { state.risk = e.target.checked; } }), tr("risk")),
    ...safetyNotices()
  ],
  () => {
    const alerts = safetyNotices();
    const head = el("h2", { tabindex: "-1" }, tr("s5"));
    // An emergency replaces the ranking altogether.
    if (alerts.some(n => n.classList.contains("urgent"))) return [head, ...alerts];
    const results = Engine.rank(state);
    return [
      head,
      ...alerts,
      state.symptoms.length && el("div", { id: "save" }),
      (state.days === 3 || state.risk) && el("div", { class: "notice warn" }, el("p", {}, tr("seeDoc"))),
      ...(results.length ? [el("p", {}, tr("resNote")), ...results.map(r =>
        el("article", { class: "result" },
          el("h3", {}, r.condition.name[lang]),
          el("p", { class: "score" }, `${r.percent}% ${tr("match")} (${r.matched}/${r.total})`),
          el("progress", { max: "100", value: r.percent, "aria-hidden": "true" }),
          el("h4", {}, tr("care")), el("p", {}, r.condition.care[lang]),
          el("h4", {}, tr("when")), el("p", {}, r.condition.see[lang]),
          MORE[r.condition.id] && el("a", { href: "https://medlineplus.gov/" + MORE[r.condition.id], target: "_blank", rel: "noopener" }, tr("readMore"))))]
        : state.symptoms.length ? [] : [el("p", {}, tr("noRes"))]),
      state.symptoms.length && el("h3", {}, tr("basic")),
      ...state.symptoms.map(id => {
        const [, , care, see, page] = INFO[id];
        return el("article", { class: "result" },
          el("h3", {}, SYMPTOMS[id].label[lang]), el("p", {}, care[lang]),
          el("h4", {}, tr("when")), el("p", {}, see[lang]),
          page && el("a", { href: "https://medlineplus.gov/" + page, target: "_blank", rel: "noopener" }, tr("readMore")));
      })
    ];
  }
];

function canContinue() {
  if (state.step === 0) return state.symptoms.length > 0 || Engine.redFlags(state.query).length > 0 || Engine.crisis(state.query);
  if (state.step === 1) return state.days !== null;
  if (state.step === 2) return state.cause !== null;
  return true;
}
function updateNext() { const b = $("#next"); if (b) b.disabled = !canContinue(); }

function reset() {
  Object.assign(state, { symptoms: [], query: "", days: null, cause: null, flags: [], risk: false });
  go(0);
}

function render() {
  // account.js redraws its save button after each render.
  queueMicrotask(() => document.dispatchEvent(new Event("vitalyn:render")));
  // Drop answers that no longer belong to the chosen symptoms.
  if (state.cause && !causesFor(state.symptoms).includes(state.cause)) state.cause = null;
  state.flags = state.flags.filter(f => flagsFor(state.symptoms).includes(f));
  if (!$("#wizard")) return; // the home page has no symptom check
  const s = state.step;
  $("#steps").replaceChildren(...[1, 2, 3, 4, 5].map(i =>
    el("li", { "aria-current": i - 1 === s ? "step" : false, class: i - 1 < s ? "done" : "" }, el("span", {}, tr("s" + i)))));
  const nav = el("div", { class: "actions" },
    s > 0 && el("button", { type: "button", class: "btn ghost", onclick: () => go(s - 1) }, tr("back")),
    s < 4 ? el("button", { type: "button", class: "btn", id: "next", onclick: () => go(s + 1) }, tr(s === 3 ? "see" : "next"))
          : el("button", { type: "button", class: "btn", onclick: reset }, tr("again")));
  $("#wizard").replaceChildren(...views[s]().filter(Boolean), nav);
  if (s === 0) suggestions();
  updateNext();
}

function setLanguage(code) {
  lang = Math.max(0, LANGS.findIndex(l => l[0] === code));
  document.documentElement.lang = LANGS[lang][0];
  $("#lang").value = LANGS[lang][0];
  document.querySelectorAll("[data-t]").forEach(n => (n.textContent = tr(n.dataset.t) || n.textContent));
  try { localStorage.setItem("vitalyn-lang", code); } catch {}
  render();
}

$("#lang").append(...LANGS.map(([code, name]) => el("option", { value: code }, name)));
$("#lang").addEventListener("change", e => setLanguage(e.target.value));
let saved = null;
try { saved = localStorage.getItem("vitalyn-lang"); } catch {}
setLanguage(saved || navigator.language.slice(0, 2));
