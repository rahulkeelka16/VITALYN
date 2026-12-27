// Fixes small typing mistakes by matching each word to the closest word the rules know.
const Spell = (() => {
  // Body, complaint and Hinglish words that may not appear in the symptom lists.
  const EXTRA = "pain ache swelling itching burning numbness weakness stiffness bleeding lump discharge redness dry shoulder knee elbow wrist finger hand leg heel ankle thigh hip joint head face jaw neck throat voice eye ear nose mouth tooth gums tongue lips chest stomach back skin hair nail urine stool headache fever cough vomiting dizzy tired loose motion constipation breathing " +
    "dard bukhar khansi zukam jukam sardi sujan khujli jalan chakkar ulti dast kamzori thakan kandha kandhe kandho ghutna ghutne ghutno kamar peeth gardan haath pair aankh kaan naak gala daant pet seena chhati kohni kalai ungli takhna sunn khoon saans neend bhook peshab nakhun kaap kamp hoth hont fat phat jhad sunai dikh dhundhla lagti lagta aati aata jate jata gaya gayi kharash kharish akdan jakdan gaanth bawaseer muhase rusi pasina thand kharrate ghabrahat bechaini tanav gussa udas behosh daura saanp kutta mujhko dikkat takleef lene chehre seene kamjori soojan bukhaar khaasi";
  // Everyday words that must never be "corrected".
  const PLAIN = new Set(("the and but with for from have has had been was were are is am my me i he she it its we you they them his her our your this that these those there here when what which who how why not no yes " +
    "very too also just only some any all more most much many lot little bit since days day week weeks month months year years today yesterday night morning evening time hour hours ago last past first " +
    "feel feels feeling felt get gets getting got make makes made take takes go goes going went come coming came walk walking work working play playing eat eating food drink drinking water sleep sleeping wake " +
    "light right left side top down up out over under again still even after before while during because like about into than then them one two three four five six seven bad good new old hard soft hot cold " +
    "something strange thing things weird anything nothing someone keep keeps bothers bother problem issue suffering please help doctor home school office child baby mother father friend mera meri mere mujhe hai hain raha rahi rahe rha rhi rhe hota hoti bahut thoda se me mein ko ka ki ke par aur bhi kya nahi " +
    "desde hace tengo duele dolor cabeza fiebre").split(" "));
  const key = w => w.replace(/ee/g, "i").replace(/oo/g, "u").replace(/ph/g, "f").replace(/(.)\1+/g, "$1")
    .replace(/([bcdgjkpt])h/g, "$1").replace(/w/g, "v").replace(/z/g, "j");

  // Edit distance counting a swap of two neighbouring letters as one change.
  function distance(a, b) {
    const d = [...Array(a.length + 1)].map((_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }

  let words = null, keys = null;
  function load() {
    const all = [EXTRA, ...Object.values(SYMPTOMS).flatMap(s => [s.label[0], ...s.words])].join(" ").toLowerCase();
    words = [...new Set(all.match(/[a-z]{3,}/g))];
    keys = new Map(words.map(w => [key(w), w]));
  }

  function word(w) {
    if (w.length < 3 || PLAIN.has(w) || words.includes(w)) return w;
    if (w === "drd") return "dard";
    if (w === "paining" || w === "pains") return "pain";
    // Endings such as "coughs" or "itching" are already understood.
    if (words.includes(w.replace(/(s|es|ing|ed)$/, ""))) return w;
    if (w.length >= 4 && keys.has(key(w))) return keys.get(key(w));
    if (w.length < 4) return w;
    let best = w, score = 3;
    for (const k of words) {
      if (k[0] !== w[0] || k.length < 4 || Math.abs(k.length - w.length) > 2) continue;
      const n = distance(w, k);
      // Two slips are allowed only when the word starts the same way.
      const most = w.length >= 8 || (w.length >= 6 && k.slice(0, 3) === w.slice(0, 3)) ? 2 : 1;
      if (n <= most && n < score) { best = k; score = n; }
    }
    return best;
  }

  function fix(text) {
    if (!words) load();
    return text.toLowerCase().replace(/(?<![\p{L}\p{M}])[a-z]+(?![\p{L}\p{M}])/gu, word);
  }

  // Loose guesses for "Did you mean", when nothing matched.
  function guess(text, parts) {
    const said = (fix(fromHinglish(text)).match(/[a-z]{3,}/g) || []).filter(w => !PLAIN.has(w));
    return Object.entries(SYMPTOMS).map(([id, s]) => {
      const own = [s.label[0], ...s.words].join(" ").toLowerCase().match(/[a-z]{3,}/g) || [];
      const score = said.filter(w => own.some(o => o === w || (w.length >= 4 && (o.startsWith(w.slice(0, 4)))))).length +
        parts.filter(p => own.includes(p)).length;
      return [id, score];
    }).filter(r => r[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 6).map(r => r[0]);
  }

  return { fix, guess };
})();
