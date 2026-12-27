// Rule-based search and ranking. No AI, no network calls.
const Engine = (() => {
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC").replace(/['’]/g, "").replace(/ँ/g, "ं").replace(/़/g, "");
  const tokens = s => norm(s).match(/[\p{L}\p{M}\p{N}]+/gu) || [];

  // True if a and b differ by at most one insert, delete, swap or replace.
  function near(a, b) {
    if (a === b) return true;
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) ||
      a.slice(i + 1) === b.slice(i) ||
      (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }

  function phraseScore(query, phrase, strict, exact) {
    const words = tokens(phrase);
    let total = 0;
    for (const w of words) {
      let best = 0;
      for (const q of query) {
        if (q === w || (exact && (q === w + "s" || w === q + "s"))) best = 1;
        else if (exact) continue;
        else if (!strict && q.length >= 3 && w.startsWith(q)) best = Math.max(best, 0.7);
        else if (w.length >= 5 && (!strict || q[0] === w[0]) && near(q, w)) best = Math.max(best, 0.8);
        // Long words may have two slips, e.g. "headake".
        else if (w.length >= 8 && q.length >= 6 && q.slice(0, 4) === w.slice(0, 4) && Math.abs(q.length - w.length) <= 1) best = Math.max(best, 0.6);
      }
      if (!best) return 0; // every word of the phrase must be present
      total += best;
    }
    // Longer phrases are more specific, so they rank higher.
    return total / words.length + words.length * 0.1;
  }

  // One word against a list entry; "dukh*" also matches "dukhat", "dukhtay".
  const is = (word, entry) => {
    const n = norm(entry);
    return n.endsWith("*") ? word.startsWith(n.slice(0, -1)) : word === n;
  };
  const has = (words, list) => words.some(w => list.some(entry => is(w, entry)));
  // Body parts mentioned together with a pain word.
  const painIn = words => has(words, PAIN_WORDS) ? Object.keys(BODY_PARTS).filter(k => has(words, BODY_PARTS[k])) : [];

  // Stomach pain described as low down or to one side.
  const lowSide = words => painIn(words).includes("stomachpain") && has(words, LOW_SIDE);

  function search(text, strict) {
    const q = tokens(text);
    if (!q.length) return [];
    const parts = painIn(q);
    if (lowSide(q)) parts.push("lowerbelly");
    return Object.entries(SYMPTOMS)
      .map(([id, s]) => ({ id, score: Math.max(parts.includes(id) ? (id === "lowerbelly" ? 1.8 : 1.5) : 0, ...[...s.label, ...s.words].map(p => phraseScore(q, p, strict, s.exact))) }))
      .filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(r => r.id);
  }

  // Exact phrase check for safety notices. Over-warning is acceptable here.
  const contains = (text, phrase) => norm(text).includes(norm(phrase));
  // A nosebleed, cut or period is not the "internal bleeding" warning by itself.
  const outer = ["gum","gums","मसूड़ों","हिरड्यांतून","nose","naak","नाक","nariz","cut","period","periods","पाळी"];
  const inner = ["vomit","vomiting","stool","urine","cough","coughing","उल्टी","उलटी","मल","पेशाब","लघवी"];
  const minorBleed = text => { const w = tokens(text); return has(w, outer) && !has(w, inner); };
  const bothForms = text => text + " . " + fromHinglish(Spell.fix(text));
  const redFlags = raw => { const text = bothForms(raw); return Object.keys(RED_WORDS).filter(k => !(k === "r_blood" && minorBleed(text))).filter(k =>
    RED_WORDS[k].some(p => contains(text, p)) || (k === "r_chest" && painIn(tokens(text)).includes(k))); };
  const crisis = text => CRISIS_WORDS.some(p => contains(bothForms(text), p));

  function rank({ symptoms, days, cause }) {
    return CONDITIONS
      .filter(c => c.key.some(k => symptoms.includes(k)))
      .map(c => {
        const hit = c.symptoms.filter(s => symptoms.includes(s)).length;
        const matched = hit + c.days.includes(days) + c.causes.includes(cause);
        const total = c.symptoms.length + 2;
        return { condition: c, percent: Math.round(100 * matched / total), matched, total };
      })
      .filter(r => r.percent >= 40)
      .sort((a, b) => b.percent - a.percent || b.matched - a.matched)
      .slice(0, 3);
  }

  const lowBelly = text => lowSide(tokens(fromHinglish(text)));

  return { search, redFlags, crisis, rank, lowBelly };
})();
