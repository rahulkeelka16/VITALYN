// Hinglish (Hindi typed in English letters) is rewritten into simple English before matching.
// Each entry: [pattern, English]. Longer phrases come first. Patterns allow common spellings.
const HINGLISH = [
  // feelings and emergencies
  [/\b(marna|mar jana) (cha+h?ta|cha+h?ti)\b|\bjeena nahi\b|\bkhudkushi\b|\baatmahatya\b/g, "want to die"],
  [/\bsa+ns? (lene me[in]* )?(nahi|nhi) (aa+|le pa+)( ?r[a]?h[aie])?\b|\bsa+ns? (lene me[in]* )?(dikkat|takle+f|pareshani)\b|\bdum ghut\w*/g, "cant breathe"],
  [/\bsa+ns? (ph?oo?l\w*|chadh\w*)|\bdam (lag|phool)\w*/g, "shortness of breath"],
  [/\bbeho+sh\w*/g, "fainted"], [/\bdaur[ae]+ (pad|aa)\w*/g, "seizure"],
  [/\bsa+np ne ka+ta?\b/g, "snake bite"], [/\b(kutt?e?|kutta) ne ka+ta?\b/g, "dog bite"],
  // things that are missing or hard
  [/\b(ni+nd|neend) (nahi|nhi|na)( aa?t[ia]| aa r[a]?h[ie])?\b/g, "cant sleep"],
  [/\bbhoo?kh (nahi|nhi|na)( lag(t[ia]| r[a]?h[ie]))?\b/g, "no appetite"],
  [/\bsunai (nahi|nhi|kam)( de(ta| r[a]?ha))?\b|\bkam sunai\b/g, "cant hear"],
  [/\b(dhu?ndh?la|dhundla) ?(dikh\w*)?|\bsaaf (nahi|nhi) dikh\w*/g, "blurred vision"],
  [/\bbhool (jata|jati|raha|rahi)\w*|\byaad (nahi|nhi) reh?t\w*/g, "forgetting things"],
  [/\bman (nahi|nhi) lag\w*|\budaa?si\b|\budaa?s\b/g, "low mood"],
  [/\bghab(a)?ra[h]?at\b|\bbech(a)?ini\b|\bchinta\b/g, "anxiety"], [/\btanav\b|\btension\b/g, "stress"],
  [/\bgussa\b|\bchidchid\w*/g, "irritability"],
  // body parts
  [/\bkandh\w*/g, "shoulder"], [/\bgh?utn\w*/g, "knee"], [/\bko[h]?ni\w*/g, "elbow"], [/\bkala+i\w*/g, "wrist"],
  [/\bungl\w*/g, "finger"], [/\bha+th\w*/g, "hand"], [/\b(pair|paer|pao|paon|pav|taang|tang)(o|on|e)?\b/g, "leg"],
  [/\be+di\w*/g, "heel"], [/\btakhn\w*/g, "ankle"], [/\bjaa?ngh\w*/g, "thigh"], [/\bkool?h[ae]\w*/g, "hip"], [/\bjod(o|on|e)?\b/g, "joint"],
  [/\b(sir|sar|matha|sr)\b/g, "head"], [/\bchehr\w*|\bmuh pe\b/g, "face"], [/\bjabd\w*/g, "jaw"], [/\bgardan\w*/g, "neck"],
  [/\bgal[ae] (me|mein|mai)?\b/g, "throat "], [/\bgala\b/g, "throat"], [/\baa?wa+[zj]\b/g, "voice"],
  [/\b(aankh|ankh|aakh)\w*/g, "eye"], [/\bpalak\w*/g, "eyelid"], [/\bka+n(o|on)?\b/g, "ear"], [/\bna+k\b/g, "nose"],
  [/\b(muh|munh|mooh)\b/g, "mouth"], [/\bda+nt\w*/g, "tooth"], [/\bmas(oo|u)d\w*/g, "gums"], [/\bjee?bh\b/g, "tongue"], [/\bhoth\w*|\bhont\w*/g, "lips"],
  [/\b(seen[ae]|sine|chh?a+ti)\b/g, "chest"], [/\b(?<!my )(pet|pait|peit)\b/g, "stomach"], [/\bpee?th\b/g, "back"], [/\bkamar\b/g, "back"],
  [/\bskin|\bchamd[ie]\b|\btwacha\b/g, "skin"], [/\bba+l(o|on)?\b/g, "hair"], [/\bna+khoon\w*|\bnakhun\w*/g, "nail"],
  [/\bpesha+b\b|\bsusu\b/g, "urine"], [/\b(tatti|potty|latrine)\b/g, "stool"],
  // what is wrong
  [/\bsar ?dard\b/g, "headache"],
  [/\bdard\b|\bdukh\w*|\bdarad\b|\bpeeda\b/g, "pain"], [/\b(soo+|su)jan\b|\bsooj\w*|\bsuj\w*/g, "swelling"],
  [/\bkh?ujl\w*|\bkharish\b/g, "itching"], [/\bjalan\b|\bjal[ae]n\b|\bjal r[a]?h\w*/g, "burning"],
  [/\bsunn\b|\bsun (?=ho|pad)|\bjh?anjh?ana\w*|\bjhunjhun\w*/g, "numbness"], [/\bkamzo+ri\b|\bkamjo+ri\b/g, "weakness"],
  [/\bakd[ae]n\b|\bakad\w*|\bjakad\w*/g, "stiffness"], [/\bkhoo?n\b/g, "blood"], [/\bgaa?nth?\b|\bgaa?th\b/g, "lump"],
  [/\bla+l\b/g, "red"], [/\bsukh[aie]\b|\bsookh[aie]\b|\brookh[aie]\b/g, "dry"], [/\bpeel[aie]\b/g, "yellow"],
  [/\bbukh?a+r\b|\btaap\b/g, "fever"], [/\bkh?a+ns[ie]\b/g, "cough"], [/\bzu+ka+m\b|\bju+ka+m\b|\bsardi\b/g, "cold"],
  [/\bchh?ee?nk\w*/g, "sneezing"], [/\bulti\w*/g, "vomiting"], [/\bji (machl|michl)\w*/g, "nausea"],
  [/\bchakk?ar\w*/g, "dizzy"], [/\bthaka+n\b|\bthak[a-z]*\b/g, "tired"], [/\bdast\b|\bloose motion\w*/g, "loose motion"],
  [/\bkab[zj]\w*/g, "constipation"], [/\bbadhazmi\b|\bapach\b/g, "indigestion"], [/\bchh?al[ae]\w*/g, "blisters"],
  [/\bfod[ae]\b|\bphod[ae]\b/g, "boil"], [/\bmuha+s\w*/g, "acne"], [/\brusi\b|\broosi\b/g, "dandruff"],
  [/\bpasin\w*/g, "sweating a lot"], [/\bkamp\w*|\bkaa?n?p r[a]?h\w*/g, "shaking"], [/\bthand lag\w*/g, "chills"],
  [/\bkharrat\w*/g, "snoring"], [/\bbawaseer\b/g, "piles"], [/\bchot\b/g, "wound"], [/\bmoch\b/g, "sprain"],
  [/\bkat (gaya|gayi)\b/g, "cut"], [/\bjal (gaya|gayi)\b/g, "burn"], [/\bbadbu\b/g, "smell"],
  [/\bkharash\b/g, "pain"], [/\bjha[d]+\w*|\bjhad\w*|\bgir(ta|te|) r[a]?h\w*/g, "fall"],
  [/\bfat (r[a]?h|gay)\w*|\bphat (r[a]?h|gay)\w*/g, "cracked"],
  // joining words
  [/\blekin\b|\bpar(antu)?\b(?= )/g, "but"], [/\baur\b/g, "and"]
];
const fromHinglish = text => HINGLISH.reduce((out, [pattern, english]) => out.replace(pattern, english), text.toLowerCase());
