const state = { text: "", asked: false, symptoms: [], removed: [], added: [], taught: "", amount: "", unit: "days", days: -1, cause: "unknown", risk: false };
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

const notice = (kind, title, text) =>
  el("div", { class: "notice " + kind, role: "alert" }, el("strong", {}, tr(title)), el("p", {}, tr(text)));

function safetyNotices() {
  const out = [];
  if (Engine.crisis(state.text)) out.push(notice("urgent", "crisisT", "crisisD"));
  if (Engine.redFlags(state.text).length) out.push(notice("urgent", "urgentT", "urgentD"));
  if (state.symptoms.includes("lowerbelly") || Engine.lowBelly(state.text)) {
    out.push(notice("warn", "sideT", "sideD"));
    out[out.length - 1].append(el("a", { href: "https://medlineplus.gov/appendicitis.html", target: "_blank", rel: "noopener" }, tr("readMore")));
  }
  return out;
}

// For anything the rules do not cover: the person can look it up at the source.
const lookUp = words => el("a", { class: "btn ghost", target: "_blank", rel: "noopener",
  href: "https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&query=" + encodeURIComponent(words.slice(0, 200)) }, tr("lookUp"));

const list = (title, items) => items.length ? [el("h4", {}, tr(title)), el("ul", {}, ...items.map(t => el("li", {}, t)))] : [];
const link = page => page && el("a", { href: "https://medlineplus.gov/" + page, target: "_blank", rel: "noopener" }, tr("readMore"));

// Turns "5 days" or "2 weeks" into the ranges the rules use.
function daysCode(n, unit) {
  if (unit === "hours") return n <= 24 ? 0 : n <= 72 ? 1 : n <= 168 ? 2 : 3;
  if (unit === "weeks") return n <= 1 ? 2 : 3;
  if (unit === "months") return 3;
  return n <= 0 ? 0 : n <= 3 ? 1 : n <= 7 ? 2 : 3;
}

// Close matches the person can tap, so a different wording still leads somewhere.
function didYouMean() {
  const lower = fromHinglish(Spell.fix(state.text));
  const parts = ["shoulder","knee","elbow","wrist","hand","leg","ankle","foot","head","neck","throat","eye","ear","nose","mouth","tooth","chest","stomach","back","skin","hair","nail","urine"].filter(p => lower.includes(p));
  const found = Spell.guess(state.text, parts).filter(id => !state.symptoms.includes(id));
  return found.length > 0 && el("article", { class: "result" }, el("h3", {}, tr("meanT")),
    el("div", { class: "chips" }, ...found.map(id => el("button", { type: "button", class: "chip",
      onclick: () => { state.added.push(id); state.removed = state.removed.filter(x => x !== id); render(); } }, SYMPTOMS[id].label[lang]))));
}

// Ask what a sentence that was not understood meant, and remember the answer.
function teach(unknown) {
  if (state.taught) return el("div", { class: "notice warn", role: "status" }, el("p", {}, tr(state.taught)));
  const phrase = unknown.find(p => Learn.usable(Learn.words(p)));
  if (!phrase) return null;
  const last = state.added[state.added.length - 1];
  const pick = el("select", { id: "meaning", "aria-label": tr("teachT") }, el("option", { value: "" }, tr("choose")),
    ...Object.keys(SYMPTOMS).sort((a, b) => SYMPTOMS[a].label[lang].localeCompare(SYMPTOMS[b].label[lang]))
      .map(id => el("option", { value: id, selected: id === last }, SYMPTOMS[id].label[lang])));
  return el("article", { class: "result teach" },
    el("h3", {}, tr("teachT")),
    el("p", {}, "“" + Learn.words(phrase).join(" ") + "”"),
    pick,
    el("p", {}, el("small", {}, tr("teachD"))),
    el("button", { type: "button", class: "btn", id: "teach", onclick: () => {
      const lesson = pick.value && Learn.remember(phrase, pick.value);
      if (!lesson) return;
      state.added.push(lesson.symptom);
      state.taught = "taughtHere";
      document.dispatchEvent(new CustomEvent("vitalyn:lesson", { detail: lesson }));
      render();
    } }, tr("teachB")));
}

function answer() {
  if (!state.asked) return [];
  const alerts = safetyNotices();
  // An emergency replaces everything else.
  if (alerts.some(n => n.classList.contains("urgent"))) return alerts;
  const read = Decode.read(state.text);
  state.symptoms = [...new Set([...read.symptoms, ...state.added])].filter(id => !state.removed.includes(id));
  // The "how long" box wins over what was read from the text.
  state.days = state.amount !== "" ? daysCode(+state.amount, state.unit) : read.days;
  const names = ids => ids.map(id => SYMPTOMS[id].label[lang]).join(", ");
  const understood = el("article", { class: "result understood" },
    el("h3", {}, tr("medT")),
    el("ul", {}, ...state.symptoms.map(id => el("li", {},
      el("b", {}, MEDICAL[id]), " (" + SYMPTOMS[id].label[lang] + ") ",
      el("button", { type: "button", class: "drop", "aria-label": tr("remove") + ": " + SYMPTOMS[id].label[lang],
        onclick: () => { state.removed.push(id); render(); } }, "✕")))),
    !state.symptoms.length && !read.extra.length && read.systems.length && el("p", {}, tr("areaT") + ": ", el("b", {}, read.systems.map(s => s[lang]).join(", "))),
    read.extra.length > 0 && el("ul", {}, ...read.extra.map(x => el("li", {}, el("b", {}, x.term),
      " (" + [x.part && x.part[lang], x.label[lang]].filter(Boolean).join(" · ") + ")"))),
    state.days >= 0 && el("p", {}, tr("s2") + ": " + (state.amount !== "" ? state.amount + " " + tr("u_" + state.unit) : tr("d" + state.days))),
    read.denied.length && el("p", {}, tr("deniedT") + ": " + names(read.denied)),
    read.unknown.length && el("p", {}, tr("unknownT") + ": “" + read.unknown.join("”, “") + "”"));
  const extras = read.extra.map(x => el("article", { class: "result" },
    el("h3", {}, [x.part && x.part[lang], x.label[lang]].filter(Boolean).join(": ")),
    el("h4", {}, tr("care")), el("p", {}, ADVICE[x.advice][lang]),
    lookUp(x.words)));
  if (!state.symptoms.length) {
    if (extras.length) return [...alerts, understood, (state.days === 3 || state.risk) && el("div", { class: "notice warn" }, el("p", {}, tr("seeDoc"))), ...extras, didYouMean(), teach(read.unknown)];
    return [...alerts, understood, didYouMean(), teach(read.unknown),
      (state.days === 3 || state.risk) && el("div", { class: "notice warn" }, el("p", {}, tr("seeDoc"))),
      el("article", { class: "result" }, el("h3", {}, tr("care")), el("p", {}, tr("genCare")),
        el("h4", {}, tr("when")), el("p", {}, tr("genSee")), el("p", {}, tr("noRuleD")), lookUp(state.text))];
  }
  const conditions = Engine.rank(state);
  return [
    ...alerts,
    understood,
    read.unknown.length > 0 && didYouMean(),
    (read.unknown.length > 0 || state.taught) && teach(read.unknown),
    (state.days === 3 || state.risk) && el("div", { class: "notice warn" }, el("p", {}, tr("seeDoc"))),
    ...state.symptoms.map(id => {
      const [causes, flags, care, see, page] = INFO[id];
      return el("article", { class: "result" },
        el("h3", {}, SYMPTOMS[id].label[lang]),
        el("h4", {}, tr("care")), el("p", {}, care[lang]),
        el("h4", {}, tr("when")), el("p", {}, see[lang]),
        ...list("flagsT", flags.map(f => tr("r_" + f))),
        ...list("s3", causes.filter(c => c !== "unknown").map(c => tr("c_" + c))),
        link(page));
    }),
    ...extras,
    ...conditions.map(r => el("article", { class: "result" },
      el("h3", {}, tr("relatedT") + ": " + r.condition.name[lang]),
      el("p", {}, r.condition.care[lang]),
      el("h4", {}, tr("when")), el("p", {}, r.condition.see[lang]),
      link(MORE[r.condition.id]))),
    lookUp(state.text),
    el("div", { id: "save" })
  ];
}

function submit() {
  state.text = $("#problem").value.trim();
  state.asked = Boolean(state.text);
  state.removed = [];
  state.added = [];
  state.taught = "";
  render();
  if (state.asked) $("#answer").scrollIntoView({ block: "start" });
}

function render() {
  // account.js redraws its save button after each render.
  queueMicrotask(() => document.dispatchEvent(new Event("vitalyn:render")));
  if (!$("#wizard")) return; // only the symptom page has the form
  if (!state.asked) state.symptoms = [];
  const typed = $("#problem") ? $("#problem").value : state.text;
  $("#wizard").replaceChildren(
    el("h2", {}, tr("askT")),
    el("p", {}, tr("askH")),
    el("textarea", { id: "problem", rows: "4", maxlength: "1000", placeholder: tr("askPh"), "aria-label": tr("askT"),
      onkeydown: e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } } }),
    el("fieldset", { class: "howlong" }, el("legend", {}, tr("longT")),
      el("input", { id: "amount", type: "number", min: "0", max: "999", inputmode: "numeric", value: state.amount, "aria-label": tr("longT"),
        oninput: e => { state.amount = e.target.value; } }),
      el("select", { id: "unit", "aria-label": tr("longT"), onchange: e => { state.unit = e.target.value; } },
        ...["hours", "days", "weeks", "months"].map(u => el("option", { value: u, selected: state.unit === u }, tr("u_" + u))))),
    el("label", { class: "check" }, el("input", { id: "risk", type: "checkbox", checked: state.risk,
      onchange: e => { state.risk = e.target.checked; render(); } }), tr("risk")),
    el("div", { class: "actions" }, el("button", { type: "button", class: "btn", id: "ask", onclick: submit }, tr("askB"))),
    el("div", { id: "answer", "aria-live": "polite" }, ...answer().filter(Boolean)));
  $("#problem").value = typed;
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
