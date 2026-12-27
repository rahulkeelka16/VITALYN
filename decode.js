// Turns a free-text description into medical terms. Rules only: no AI, no network calls.
const MEDICAL = {
  headache:"Cephalalgia", fever:"Pyrexia", cough:"Tussis (cough)", sorethroat:"Pharyngeal pain", runnynose:"Rhinorrhoea / nasal congestion",
  sneezing:"Sternutation", itchyeyes:"Ocular pruritus / lacrimation", bodyache:"Myalgia", tired:"Fatigue / asthenia", legpain:"Lower limb pain",
  backpain:"Dorsalgia / cervicalgia", nausea:"Nausea / emesis", stomachpain:"Abdominal pain", heartburn:"Pyrosis / dyspepsia",
  diarrhoea:"Diarrhoea", dizzy:"Dizziness / vertigo", thirst:"Polydipsia / xerostomia", lowerbelly:"Lower abdominal or flank pain",
  urineburn:"Dysuria / urinary frequency", constipation:"Constipation", toothache:"Odontalgia", earache:"Otalgia",
  redeye:"Conjunctival redness / eye pain", rash:"Dermatitis / pruritus", mouthulcer:"Oral ulcer", bloating:"Flatulence / abdominal distension",
  insomnia:"Insomnia", nosebleed:"Epistaxis", burn:"Minor thermal burn", cut:"Laceration / abrasion", jointpain:"Arthralgia",
  periodpain:"Dysmenorrhoea", swollenfeet:"Peripheral oedema", appetite:"Anorexia (loss of appetite)", palpitations:"Palpitations",
  hiccups:"Singultus", acne:"Acne vulgaris", hairloss:"Alopecia", sunburn:"Solar erythema", insectbite:"Insect bite or sting", sprain:"Sprain"
};

// For problems outside the list: the body system, found from the words used.
const SYSTEMS = [
  [["Eye (ophthalmic)","आँख (नेत्र)","डोळे (नेत्र)","Ojos (oftalmológico)"], /\b(eyes?|vision|sight)\b|aankh|आँख|आंख|डोळ|ojo|vista/],
  [["Ear, nose or throat (ENT)","कान, नाक या गला","कान, नाक किंवा घसा","Oído, nariz o garganta"], /\b(ears?|hearing|nose|smell|throat|voice|swallow\w*)\b|कान|नाक|गला|घसा|oído|garganta|nariz/],
  [["Mouth or teeth (oral)","मुँह या दाँत","तोंड किंवा दात","Boca o dientes"], /\b(mouth|tooth|teeth|gums?|tongue|lips?|taste)\b|दाँत|दांत|मुँह|मसूड़|जीभ|तोंड|boca|diente|lengua/],
  [["Skin, hair or nails (dermatological)","त्वचा, बाल या नाखून","त्वचा, केस किंवा नखे","Piel, pelo o uñas"], /\b(skin|hair|nails?|spots?|patch\w*|itch\w*|lump|boil)\b|त्वचा|बाल|नाखून|केस|नख|piel|uña|pelo/],
  [["Chest, heart or breathing","सीना, दिल या साँस","छाती, हृदय किंवा श्वास","Pecho, corazón o respiración"], /\b(chest|heart|lungs?|breath\w*)\b|सीन|दिल|छाती|साँस|श्वास|pecho|corazón/],
  [["Stomach and digestion (gastrointestinal)","पेट और पाचन","पोट आणि पचन","Estómago y digestión"], /\b(stomach|belly|tummy|abdomen|stool|motion|digest\w*|bowel|anus|piles)\b|pet\b|पेट|पोट|estómago|barriga/],
  [["Urinary or reproductive","पेशाब या प्रजनन अंग","लघवी किंवा प्रजनन","Urinario o reproductivo"], /\b(urin\w*|pee|bladder|kidney|private|period|pregnan\w*|breast)\b|पेशाब|लघवी|पाळी|माहवारी|orina|regla/],
  [["Muscles, bones or joints (musculoskeletal)","मांसपेशी, हड्डी या जोड़","स्नायू, हाडे किंवा सांधे","Músculos, huesos o articulaciones"], /\b(knees?|elbow|shoulder|wrist|ankle|hip|joints?|bones?|muscles?|neck|back|legs?|arms?|hands?|foot|feet|fingers?|toes?|heel)\b|घुटन|कंधा|कमर|हाथ|पैर|गुडघ|खांद|पाय|rodilla|hombro|brazo|mano|pie\b/],
  [["Mind, mood or sleep","मन, मूड या नींद","मन, मनःस्थिती किंवा झोप","Mente, ánimo o sueño"], /\b(stress\w*|anxi\w*|worr\w*|sad|depress\w*|mood|sleep\w*|memory|focus|panic)\b|तनाव|चिंता|उदास|नींद|झोप|ansiedad|triste/],
  [["Brain and nerves (neurological)","दिमाग और नसें","मेंदू आणि नसा","Cerebro y nervios"], /\b(head|numb\w*|tingl\w*|shak\w*|tremor|balance|faint\w*)\b|सिर|सुन्न|झनझन|डोके|बधिर|cabeza|hormigueo/]
];

const Decode = (() => {
  const FILLER = new Set(("i am im a an the my me is are was it its have has having had been be from since for of in on at to and or but with some very too also lot little bit " +
    "feel feeling felt get getting got suffering problem issue please help what should do can day days week weeks month months year years today yesterday ago last past morning night " +
    "mujhe mera meri hai hain ho raha rahi se mein bhi aur kya मुझे मेरा मेरी है हैं हो रहा रही से में भी और क्या मला माझे माझा आहे आणि tengo me mi el la un una y de desde hace estoy").split(" "));
  const KEEP = "appetite|energy|sleep|motion";
  // "no fever" / "without cough" / "बुखार नहीं है" are things the person does not have.
  const NEG_BEFORE = new RegExp(`\\b(?:no|without|not having|dont have|do not have|sin|no tengo)\\s+(?:any\\s+|a\\s+|an\\s+)?(?!(?:${KEEP})\\b)([a-z]+(?:\\s+(?:pain|ache))?)`, "g");
  const NEG_AFTER = /(nahi|nahin|नहीं|नाही)\s*(hai|है|आहे)?\s*$/;
  const KEEP_AFTER = /नींद|भूख|झोप|भूक|neend|bhookh/;

  function duration(text) {
    const s = text.toLowerCase().replace(/[०-९]/g, d => "०१२३४५६७८९".indexOf(d));
    const nums = { a:1, an:1, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, couple:2, few:2, ek:1, do:2, teen:3, एक:1, दो:2, दोन:2, तीन:3, चार:4, un:1, una:1, dos:2, tres:3 };
    const count = w => w === undefined ? 1 : /^\d+$/.test(w) ? +w : nums[w] || 1;
    const find = units => { const m = s.match(new RegExp(`(?:(\\d+|[^\\s,.]+)\\s*)?(?:${units})`)); return m && count(m[1]); };
    if (find("months?\\b|mahin|महीन|महिन|mes(?:es)?\\b|years?\\b|saal\\b|साल|वर्ष")) return 3;
    const w = find("weeks?\\b|haft|हफ़्त|हफ्त|आठवड|semanas?\\b");
    if (w) return w > 1 ? 3 : 2;
    const d = find("days?\\b|din\\b|दिन|दिवस|d[ií]as?\\b");
    if (d && !/\btoday\b/.test(s)) return d <= 3 ? 1 : d <= 7 ? 2 : 3;
    if (/yesterday|\bkal\b|कल से|काल|\bayer\b/.test(s)) return 1;
    if (/today|this morning|tonight|\baaj\b|आज|\bhoy\b/.test(s)) return 0;
    return -1;
  }

  function read(text) {
    const found = new Set(), denied = new Set(), unknown = [];
    const clauses = text.toLowerCase().replace(/['’]/g, "").split(/[,.;!?।\n]+|\b(?:but|lekin|because|pero)\b|लेकिन|पण/);
    for (let clause of clauses) {
      clause = clause.trim();
      if (!clause) continue;
      if (NEG_AFTER.test(clause) && !KEEP_AFTER.test(clause)) { Engine.search(clause, true).forEach(id => denied.add(id)); continue; }
      clause = clause.replace(NEG_BEFORE, (all, what) => { Engine.search(what, true).forEach(id => denied.add(id)); return " "; });
      const ids = Engine.search(clause, true);
      ids.forEach(id => found.add(id));
      // Say which parts were not understood, so nothing is silently ignored.
      for (const piece of clause.split(/\band\b|\balso\b|\baur\b|और|आणि|\by\b/)) {
        const words = (piece.match(/[\p{L}\p{M}]+/gu) || []).filter(w => !FILLER.has(w) && w.length > 2);
        if (!words.length || Engine.search(piece, true).length) continue;
        const covered = ids.some(id => words.some(w => [...SYMPTOMS[id].words, SYMPTOMS[id].label[0], ...(BODY_PARTS[id] || [])].join(" ").toLowerCase().includes(w.replace(/s$/, ""))));
        if (!covered) unknown.push(piece.trim());
      }
    }
    found.forEach(id => denied.delete(id));
    const lower = text.toLowerCase();
    return { symptoms: [...found], denied: [...denied], unknown, days: duration(text), systems: SYSTEMS.filter(([, re]) => re.test(lower)).map(([name]) => name) };
  }

  return { read, duration };
})();
