// Learning from people, without AI: "these words mean this symptom".
// Nothing is remembered unless the person presses the button. Learning only adds symptoms;
// it never changes advice or removes an emergency warning.
const Learn = (() => {
  const KEY = "vitalyn-lessons";
  const SKIP = new Set("i im am a an the my me is are was it in on of to at and or but with have has had been since from for very so some feel feeling getting mera meri mere mujhe hai hain ho raha rahi rahe rha me mein se ka ki ke bahut है हैं में से का की के मेरा मेरी मुझे आहे".split(" "));
  let shared = []; // lessons confirmed by several people, filled in by account.js

  // The meaningful words of a sentence that was not understood.
  const words = text => [...new Set((text.toLowerCase().match(/[\p{L}\p{M}]+/gu) || []).filter(w => !SKIP.has(w)))].slice(0, 5);
  // One word alone is learned only if the rules do not already know it.
  const usable = list => list.join(" ").length <= 60 && (list.length > 1 || (list.length === 1 && list[0].length >= 4 && !Engine.search(list[0], true).length && ![...PARTS, ...COMPLAINTS].some(r => r[2].test(list[0]))));

  function local() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  }

  function find(text) {
    const said = new Set(text.toLowerCase().match(/[\p{L}\p{M}]+/gu) || []);
    return [...local(), ...shared].filter(l => SYMPTOMS[l.symptom] && l.words.split(" ").every(w => said.has(w)));
  }

  function remember(phrase, symptom) {
    const list = words(phrase);
    if (!usable(list)) return null;
    const lesson = { words: list.join(" "), symptom };
    const rest = local().filter(l => l.words !== lesson.words);
    try { localStorage.setItem(KEY, JSON.stringify([...rest, lesson].slice(-200))); } catch {}
    return lesson;
  }

  return { words, usable, find, remember, setShared: list => (shared = list), forget: () => { try { localStorage.removeItem(KEY); } catch {} } };
})();
