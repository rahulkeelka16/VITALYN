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

// Problems outside the symptom list: a body part plus what is wrong with it.
// part: [medical name, label, pattern]
const PARTS = [
  ["Ocular",["Eye","आँख","डोळा","Ojo"],/\b(eyes?|vision|sight|eyelids?|ojos?)\b|aankh|आँख|आंख|डोळ/],
  ["Aural",["Ear","कान","कान","Oído"],/\b(ears?|hearing|oidos?|oídos?)\b|कान|\bkaan\b/],
  ["Nasal",["Nose","नाक","नाक","Nariz"],/\b(nose|smell|nariz)\b|नाक/],
  ["Oral",["Mouth","मुँह","तोंड","Boca"],/\b(mouth|tongue|lips?|gums?|taste|boca|lengua)\b|मुँह|जीभ|मसूड़|तोंड|जीभ/],
  ["Pharyngeal / laryngeal",["Throat or voice","गला या आवाज़","घसा किंवा आवाज","Garganta o voz"],/\b(throat|voice|swallow\w*|garganta|voz)\b|गला|गले|आवाज|घसा/],
  ["Cranial / facial",["Head or face","सिर या चेहरा","डोके किंवा चेहरा","Cabeza o cara"],/\b(head|face|jaw|cheeks?|forehead|cabeza|cara)\b|सिर|चेहर|डोके|डोक्य/],
  ["Cervical (neck)",["Neck","गर्दन","मान","Cuello"],/\b(neck|cuello)\b|गर्दन|मानेत|मान /],
  ["Shoulder",["Shoulder","कंधा","खांदा","Hombro"],/\b(shoulders?|hombro)\b|कंध|खांद/],
  ["Upper limb",["Arm or elbow","बाँह या कोहनी","हात किंवा कोपर","Brazo o codo"],/\b(arms?|elbows?|forearm|brazo|codo)\b|बाँह|बांह|कोहनी|कोपर/],
  ["Hand / wrist",["Hand, wrist or fingers","हाथ, कलाई या उँगली","हात, मनगट किंवा बोट","Mano, muñeca o dedos"],/\b(hands?|wrists?|fingers?|thumb|manos?|muñeca)\b|हाथ|कलाई|उंगल|उँगल|हाता|मनगट|बोट/],
  ["Knee",["Knee","घुटना","गुडघा","Rodilla"],/\b(knees?|rodillas?)\b|घुटन|गुडघ|ghutn/],
  ["Lower limb",["Leg, hip or thigh","पैर, कूल्हा या जाँघ","पाय, खुबा किंवा मांडी","Pierna, cadera o muslo"],/\b(legs?|hips?|thighs?|calf|calves|pierna|cadera)\b|पैर|कूल्ह|जांघ|जाँघ|पायात|पायाला/],
  ["Foot / ankle",["Foot or ankle","पंजा या टखना","पाऊल किंवा घोटा","Pie o tobillo"],/\b(foot|feet|ankles?|toes?|heels?|tobillo)\b|टखन|एड़ी|घोट्|टाच|पाऊल/],
  ["Dorsal",["Back","पीठ या कमर","पाठ किंवा कंबर","Espalda"],/\b(back|waist|spine|espalda)\b|पीठ|कमर|पाठ|कंबर|\bkamar\b/],
  ["Abdominal",["Stomach","पेट","पोट","Estómago"],/\b(stomach|belly|tummy|abdomen|estomago|estómago|barriga)\b|पेट|पोट|\bpet\b/],
  ["Thoracic",["Chest","सीना","छाती","Pecho"],/\b(chest|breasts?|ribs?|pecho)\b|सीन|छाती/],
  ["Urogenital",["Urinary or private parts","पेशाब या गुप्त अंग","लघवी किंवा गुप्तांग","Orina o partes íntimas"],/\b(urine|pee|bladder|private parts?|penis|vagina\w*|testic\w*|orina)\b|पेशाब|लघवी/],
  ["Anorectal",["Anus or piles","गुदा या बवासीर","गुद किंवा मूळव्याध","Ano o hemorroides"],/\b(anus|anal|piles|rectum|hemorroides)\b|बवासीर|मूळव्याध|गुदा/],
  ["Dermatological",["Skin, hair or nails","त्वचा, बाल या नाखून","त्वचा, केस किंवा नखे","Piel, pelo o uñas"],/\b(skin|nails?|hair|scalp|piel|uñas?|pelo)\b|त्वचा|चमड़ी|नाखून|केस|नख/]
];
// complaint: [medical name, label, pattern, advice key]
const COMPLAINTS = [
  ["Tinnitus / abnormal sound",["Ringing or sound","आवाज़ आना","आवाज येणे","Zumbido o ruido"],/\b(ringing|buzzing|humming|whistling|zumbido)\b|सीटी|घंटी|गुणगुण/,"check"],
  ["Crepitus",["Clicking or cracking","कट-कट आवाज़","कटकट आवाज","Chasquido"],/\b(click\w*|crack\w*|popping|grinding|chasquido)\b|कट कट|कटकट/,"rest"],
  ["Bleeding / haemorrhage",["Bleeding","खून आना","रक्त येणे","Sangrado"],/\b(bleed\w*|blood|sangr\w*)\b|खून|रक्त/,"bleed"],
  ["Paraesthesia / hypoaesthesia",["Numbness or tingling","सुन्नपन या झनझनाहट","बधिरपणा किंवा मुंग्या","Entumecimiento u hormigueo"],/\b(numb\w*|tingl\w*|pins and needles|hormigueo|dormid\w*)\b|सुन्न|झनझन|झुनझुन|बधिर|मुंग्या/,"nerve"],
  ["Weakness (paresis)",["Weakness","कमज़ोरी","अशक्तपणा","Debilidad"],/\b(weak\w*|cannot move|cant move|debil\w*)\b|कमज़ोर|कमजोर|अशक्त/,"nerve"],
  ["Tremor",["Shaking","काँपना","थरथरणे","Temblor"],/\b(shak\w*|trembl\w*|tremor|twitch\w*|tembl\w*)\b|कांप|काँप|थरथर|फड़क/,"check"],
  ["Visual disturbance",["Blurred or changed sight","धुंधला दिखना","धूसर दिसणे","Visión borrosa"],/\b(blur\w*|double vision|cant see|cannot see|floaters|borros\w*)\b|धुंधल|धूसर|अंधुक/,"sight"],
  ["Hearing impairment",["Trouble hearing","कम सुनाई देना","कमी ऐकू येणे","Dificultad para oír"],/\b(cant hear|cannot hear|hard of hearing|hearing loss|blocked ear)\b|सुनाई नहीं|कम सुनाई|ऐकू येत नाही/,"check"],
  ["Swelling / oedema",["Swelling","सूजन","सूज","Hinchazón"],/\b(swell\w*|swollen|puffy|hinch\w*)\b|सूजन|सूज/,"swell"],
  ["Mass (lump)",["Lump","गाँठ","गाठ","Bulto"],/\b(lumps?|bumps?|mass|bulto)\b|गांठ|गाँठ|गाठ/,"lump"],
  ["Discharge",["Discharge or pus","मवाद या पानी","पू किंवा स्त्राव","Secreción o pus"],/\b(discharge|pus|oozing|secrec\w*)\b|मवाद|पीप|स्त्राव/,"infect"],
  ["Erythema (redness)",["Redness","लाली","लालसरपणा","Enrojecimiento"],/\b(red|redness|rojo|roja)\b|लाल/,"infect"],
  ["Pruritus",["Itching","खुजली","खाज","Picor"],/\b(itch\w*|picor|pica)\b|खुजली|खाज|khujli/,"skin"],
  ["Burning sensation",["Burning","जलन","जळजळ","Ardor"],/\b(burning|ardor)\b|जलन|जळजळ|\bjalan\b/,"skin"],
  ["Dryness",["Dryness","सूखापन","कोरडेपणा","Sequedad"],/\b(dry\w*|peeling|flaky|sec[oa])\b|सूखा|रूखा|कोरड/,"skin"],
  ["Discolouration",["Change of colour","रंग बदलना","रंग बदलणे","Cambio de color"],/\b(yellow|white patch\w*|dark patch\w*|black spot\w*|discolou?r\w*|amarill\w*)\b|पीला|पिवळ|सफेद दाग|पांढरे डाग/,"check"],
  ["Stiffness",["Stiffness","अकड़न","आखडणे","Rigidez"],/\b(stiff\w*|rigid\w*)\b|अकड़|जकड़|आखड/,"rest"],
  ["Pain",["Pain","दर्द","वेदना","Dolor"],/\b(pain\w*|ache\w*|aching|hurt\w*|sore|cramp\w*|dolor|duele)\b|दर्द|दुख|वेदना|\bdard\b/,"rest"]
];
// advice key: what to do
const ADVICE = {
  rest:["Rest the area and avoid what makes it worse. See a doctor if it is strong, follows an injury or lasts more than a few days.","उस हिस्से को आराम दें। दर्द तेज़ हो, चोट के बाद हो या कुछ दिनों से ज़्यादा रहे तो डॉक्टर को दिखाएँ।","त्या भागाला विश्रांती द्या. त्रास तीव्र असल्यास, दुखापतीनंतर असल्यास किंवा काही दिवसांपेक्षा जास्त राहिल्यास डॉक्टरांना दाखवा.","Reposa la zona. Ve al médico si es fuerte, sigue a un golpe o dura varios días."],
  check:["Note when it happens and see a doctor, soon if it started suddenly or keeps getting worse.","कब होता है, यह नोट करें और डॉक्टर को दिखाएँ; अचानक शुरू हुआ हो या बढ़ रहा हो तो जल्दी।","कधी होते ते लिहून ठेवा आणि डॉक्टरांना दाखवा; अचानक सुरू झाले किंवा वाढत असल्यास लवकर.","Anota cuándo ocurre y ve al médico, pronto si empezó de golpe o empeora."],
  bleed:["See a doctor promptly. If bleeding is heavy or does not stop, call 112.","जल्द डॉक्टर को दिखाएँ। खून ज़्यादा हो या न रुके तो 112 पर फ़ोन करें।","लगेच डॉक्टरांना दाखवा. रक्तस्राव जास्त असल्यास किंवा थांबत नसल्यास 112 वर फोन करा.","Ve pronto al médico. Si es abundante o no para, llama al 112."],
  nerve:["If it started suddenly, is on one side, or comes with face drooping or speech trouble, call 112 now. Otherwise see a doctor soon.","अचानक हो, एक तरफ़ हो, या चेहरा टेढ़ा या बोलने में दिक्कत हो तो तुरंत 112 पर फ़ोन करें। वरना जल्द डॉक्टर को दिखाएँ।","अचानक झाले, एका बाजूला असेल, किंवा चेहरा वाकडा किंवा बोलताना त्रास असेल तर लगेच 112 वर फोन करा. अन्यथा लवकर डॉक्टरांना दाखवा.","Si empezó de golpe, es de un lado o afecta la cara o el habla, llama al 112 ya. Si no, ve pronto al médico."],
  sight:["See an eye doctor soon. Sudden loss of sight or sudden double vision is an emergency.","जल्द आँखों के डॉक्टर को दिखाएँ। अचानक दिखना बंद होना या दोहरा दिखना आपातस्थिति है।","लवकर नेत्रतज्ज्ञांना दाखवा. अचानक दिसणे बंद होणे किंवा दुहेरी दिसणे ही आणीबाणी आहे.","Ve pronto al oculista. Perder la vista o ver doble de golpe es una urgencia."],
  swell:["Rest and raise the area if you can. See a doctor if it is sudden, painful, hot or does not go down. Swelling of the face or throat is an emergency.","हो सके तो हिस्से को आराम देकर ऊँचा रखें। अचानक, दर्द वाली या गरम सूजन हो तो डॉक्टर को दिखाएँ। चेहरे या गले की सूजन आपातस्थिति है।","शक्य असल्यास भाग उंच ठेवा. सूज अचानक, दुखरी किंवा गरम असल्यास डॉक्टरांना दाखवा. चेहरा किंवा घशाची सूज ही आणीबाणी आहे.","Reposa y eleva la zona. Ve al médico si es súbita, dolorosa o caliente. En cara o garganta es una urgencia."],
  lump:["Do not squeeze it. Have a doctor examine any new or growing lump.","उसे न दबाएँ। कोई भी नई या बढ़ती गाँठ डॉक्टर को दिखाएँ।","ती दाबू नका. कोणतीही नवीन किंवा वाढणारी गाठ डॉक्टरांना दाखवा.","No lo aprietes. Un médico debe revisar cualquier bulto nuevo o que crece."],
  infect:["Keep it clean and do not touch or scratch it. See a doctor, soon if there is pus, fever or spreading redness.","साफ़ रखें, न छुएँ न खुजाएँ। डॉक्टर को दिखाएँ; मवाद, बुखार या फैलती लाली हो तो जल्दी।","स्वच्छ ठेवा, हात लावू नका. डॉक्टरांना दाखवा; पू, ताप किंवा पसरणारा लालसरपणा असल्यास लवकर.","Mantén limpio y no toques. Ve al médico, pronto si hay pus, fiebre o se extiende."],
  skin:["Keep it clean, avoid scratching and stop any new product. See a doctor if it spreads or lasts more than a week.","साफ़ रखें, न खुजाएँ और नया उत्पाद बंद करें। फैले या हफ़्ते से ज़्यादा रहे तो डॉक्टर को दिखाएँ।","स्वच्छ ठेवा, खाजवू नका आणि नवीन उत्पादन बंद करा. पसरल्यास किंवा आठवड्यापेक्षा जास्त राहिल्यास डॉक्टरांना दाखवा.","Mantén limpio, no rasques y deja productos nuevos. Ve al médico si se extiende o dura más de una semana."]
};
function combine(piece) {
  const complaint = COMPLAINTS.find(c => c[2].test(piece));
  if (!complaint) return null;
  const part = PARTS.find(p => p[2].test(piece));
  const [term, label, , advice] = complaint;
  const name = term === "Tinnitus / abnormal sound" || term === "Crepitus" || !part ? term : part[0] + ": " + term.toLowerCase();
  return { term: name, part: part && part[1], label, advice, words: piece };
}

const Decode = (() => {
  const FILLER = new Set(("i am im a an the my me is are was it its have has having had been be from since for of in on at to and or but with some very too also lot little bit " +
    "feel feeling felt get getting got suffering problem issue please help what should do can day days week weeks month months year years today yesterday ago last past morning night " +
    "mujhe mera meri mere hai hain ho raha rahi rha rhi rhe rahe hota hoti se mein mai bhi aur kya bahut bhut thoda kal din ke ka ki ko par tha thi मुझे मेरा मेरी है हैं हो रहा रही से में भी और क्या मला माझे माझा आहे आणि tengo me mi el la un una y de desde hace estoy").split(" "));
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
    const found = new Set(), denied = new Set(), unknown = [], extra = [];
    const english = fromHinglish(Spell.fix(text));
    const clauses = english.replace(/['’]/g, "").split(/[,.;!?।\n]+|\b(?:but|lekin|because|pero)\b|लेकिन|पण/);
    for (let clause of clauses) {
      clause = clause.trim();
      if (!clause) continue;
      if (NEG_AFTER.test(clause) && !KEEP_AFTER.test(clause)) { Engine.search(clause, true).forEach(id => denied.add(id)); continue; }
      clause = clause.replace(NEG_BEFORE, (all, what) => { Engine.search(what, true).forEach(id => denied.add(id)); return " "; });
      let ids = Engine.search(clause, true);
      const has = (...list) => list.some(id => ids.includes(id));
      if (has("kneepain", "anklepain", "heelpain", "hippain", "thighpain") && !/\bleg/.test(clause)) ids = ids.filter(id => id !== "legpain");
      if (has("shoulderpain", "neckpain") && !/\bback\b/.test(clause)) ids = ids.filter(id => id !== "backpain");
      ids.forEach(id => found.add(id));
      // Say which parts were not understood, so nothing is silently ignored.
      for (const piece of clause.split(/\band\b|\balso\b|\baur\b|और|आणि|\by\b/)) {
        const words = (piece.match(/[\p{L}\p{M}]+/gu) || []).filter(w => !FILLER.has(w) && w.length > 2);
        if (!words.length || Engine.search(piece, true).length) continue;
        const covered = ids.some(id => words.some(w => [...SYMPTOMS[id].words, SYMPTOMS[id].label[0], ...(BODY_PARTS[id] || [])].join(" ").toLowerCase().includes(w.replace(/s$/, ""))));
        if (covered) continue;
        const problem = combine(piece.trim());
        problem ? extra.push(problem) : unknown.push(piece.trim());
      }
    }
    // Words people have taught the site.
    for (const lesson of Learn.find(text)) {
      found.add(lesson.symptom);
      const taught = lesson.words.split(" ");
      for (const list of [unknown]) for (let i = list.length - 1; i >= 0; i--)
        if (taught.some(w => list[i].includes(w))) list.splice(i, 1);
    }
    found.forEach(id => denied.delete(id));
    const lower = english;
    return { symptoms: [...found], denied: [...denied], unknown, extra, days: duration(text), systems: SYSTEMS.filter(([, re]) => re.test(lower)).map(([name]) => name) };
  }

  return { read, duration };
})();
