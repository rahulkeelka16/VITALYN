// label: [en, hi, mr, es]   words: extra search terms in any language or romanised
const SYMPTOMS = {
 headache:{label:["Headache","सिर दर्द","डोकेदुखी","Dolor de cabeza"],words:["head pain","head ache","migraine","sir dard","sar dard","dokedukhi","doke dukhi","सिरदर्द","डोके दुखणे","cefalea","me duele la cabeza"]},
 fever:{label:["Fever","बुखार","ताप","Fiebre"],words:["feverish", "feeling hot", "high temperature","temperature","bukhar","bukhaar","taap","calentura"]},
 cough:{label:["Cough","खाँसी","खोकला","Tos"],words:["coughing","khansi","khasi","khokla","खांसी"]},
 sorethroat:{label:["Sore throat","गले में खराश","घसा दुखणे","Dolor de garganta"],words:["throat pain","gala kharab","gale me dard","ghasa","गला दर्द"]},
 runnynose:{label:["Runny or blocked nose","बहती या बंद नाक","नाक वाहणे किंवा बंद","Nariz tapada o que gotea"],words:["nose running", "nose blocked", "blocked nose", "runny nose","running nose","stuffy nose","cold","sardi","zukam","jukam","सर्दी","जुकाम","mocos","resfriado"]},
 sneezing:{label:["Sneezing","छींकें","शिंका","Estornudos"],words:["sneeze","chheenk","shinka","छींक"]},
 itchyeyes:{label:["Itchy or watery eyes","आँखों में खुजली या पानी","डोळे खाजणे किंवा पाणी येणे","Ojos llorosos o con picor"],words:["itchy eyes", "eyes itching", "eyes watering","eye itching","watery eyes","aankh","ojos"]},
 bodyache:{label:["Body ache","बदन दर्द","अंगदुखी","Dolor del cuerpo"],words:["body pain","muscle pain","badan dard","angdukhi"]},
 tired:{label:["Tiredness","थकान","थकवा","Cansancio"],words:["weak", "tired", "exhausted", "no energy", "thaka","fatigue","weakness","thakan","thakwa","कमज़ोरी","अशक्तपणा","fatiga"]},
 legpain:{label:["Leg pain","पैर में दर्द","पाय दुखणे","Dolor de pierna"],words:["leg ache","calf pain","cramp","pair dard","pair me dard","paay dukhi","पैर दर्द","पायदुखी","me duele la pierna"]},
 backpain:{label:["Back or neck ache","पीठ या गर्दन में दर्द","पाठ किंवा मान दुखणे","Dolor de espalda o cuello"],words:["back pain","neck pain","kamar dard","peeth dard","कमर दर्द","कंबरदुखी","पाठदुखी"]},
 nausea:{label:["Nausea or vomiting","जी मिचलाना या उल्टी","मळमळ किंवा उलटी","Náuseas o vómito"],words:["throwing up", "throw up", "puke", "puking", "feel sick", "nauseous", "ulti aa rahi","vomit","vomiting","ulti","मतली"]},
 stomachpain:{label:["Stomach pain","पेट दर्द","पोटदुखी","Dolor de estómago"],words:["tummy ache","abdominal pain","pet dard","potdukhi","पोट दुखणे","barriga"]},
 heartburn:{label:["Acidity or burning","एसिडिटी या जलन","आम्लपित्त किंवा जळजळ","Acidez o ardor"],words:["burning stomach", "indigestion", "burning chest","acidity","heartburn","gas","jalan","jaljal","अपच"]},
 diarrhoea:{label:["Loose motions","दस्त","जुलाब","Diarrea"],words:["loose stool", "loose stools", "watery stool","diarrhea","diarrhoea","loose motion","dast","julab"]},
 dizzy:{label:["Dizziness","चक्कर","चक्कर येणे","Mareo"],words:["head spinning", "spinning", "vertigo", "chakkar aa","dizzy","giddiness","chakkar","lightheaded"]},
 thirst:{label:["Thirst or dry mouth","प्यास या सूखा मुँह","तहान किंवा तोंड कोरडे","Sed o boca seca"],words:["thirsty","dry mouth","pyaas","tahan"]}
};

// Everyday sentences: a body part plus a pain word, e.g. "my head is hurting".
// A trailing * matches any ending (used for Hindi and Marathi word forms).
const PAIN_WORDS = ["pain","pains","paining","painful","hurt","hurts","hurting","ache","aches","aching","sore","dard","dukh*","दर्द","दुख*","duele","duelen","dolor"];
const BODY_PARTS = {
 headache:["head","sir","sar","सिर","सर","डोक*","cabeza"],
 legpain:["leg","legs","knee","knees","calf","thigh","ankle","foot","feet","pair","paer","paay","पैर*","पाय*","घुटन*","गुडघ*","pierna","piernas","rodilla","pie","pies"],
 stomachpain:["stomach","tummy","belly","abdomen","pet","पेट","पोट*","estomago","barriga"],
 backpain:["back","neck","shoulder","shoulders","kamar","peeth","gardan","कमर","पीठ","गर्दन","पाठ*","कंबर*","मान","espalda","cuello"],
 sorethroat:["throat","gala","gale","गला","गले","घसा","घश*","garganta"],
 bodyache:["body","badan","बदन","शरीर*","अंग","cuerpo"],
 r_chest:["chest","seena","seene","सीने","छात*","pecho"]
};

// Warning signs picked up from typed text. They trigger the emergency notice.
const RED_WORDS = {
 r_chest:["chest pain","chest pressure","seene me dard","सीने में दर्द","छातीत दुख","छातीत वेदना","dolor de pecho","dolor en el pecho"],
 r_breath:["breathing","breathless","shortness of breath","cant breathe","saans","साँस","सांस","श्वास","धाप","respirar","falta de aire"],
 r_stroke:["slurred","face drooping","paralysis","लकवा","अर्धांगवायू","parálisis","cara caída"],
 r_faint:["fainted","fainting","unconscious","seizure","fits","behosh","बेहोश","बेशुद्ध","दौरा","desmayo","convulsion"],
 r_blood:["blood","bleeding","khoon","खून","रक्त","sangre","sangrado"]
};
const CRISIS_WORDS = ["suicide","suicidal","kill myself","end my life","want to die","self harm","hurt myself","आत्महत्या","मरना चाहता","मरना चाहती","मरायचं","मरायचे आहे","suicidio","suicidarme","quiero morir","matarme","marna chahta","marna chahti"];

// Each criterion counts once: every symptom, the duration and the cause.
const CONDITIONS = [
 {id:"tension",symptoms:["headache","backpain","tired"],key:["headache"],days:[0,1],causes:["stress","sleep"],
  name:["Tension-type headache","तनाव वाला सिर दर्द","तणावामुळे डोकेदुखी","Dolor de cabeza tensional"],
  care:["Rest, drink water, take screen breaks and sleep on time.","आराम करें, पानी पिएँ, स्क्रीन से ब्रेक लें और समय पर सोएँ।","विश्रांती घ्या, पाणी प्या, स्क्रीनपासून थोडा वेळ दूर राहा आणि वेळेवर झोपा.","Descansa, bebe agua, haz pausas de pantalla y duerme a tu hora."],
  see:["It keeps coming back, gets worse or stops daily work.","बार-बार हो, बढ़े या रोज़ के काम रुकें।","वारंवार होत असेल, वाढत असेल किंवा रोजची कामे थांबत असतील.","Se repite, empeora o impide tus actividades."]},
 {id:"migraine",symptoms:["headache","nausea","dizzy"],key:["headache"],days:[0,1],causes:["stress","sleep","food"],
  name:["Migraine-like headache","माइग्रेन जैसा सिर दर्द","अर्धशिशीसारखी डोकेदुखी","Dolor de cabeza tipo migraña"],
  care:["Rest in a quiet, dark room and sip water.","शांत, अँधेरे कमरे में आराम करें और थोड़ा-थोड़ा पानी पिएँ।","शांत, अंधाऱ्या खोलीत विश्रांती घ्या आणि थोडे थोडे पाणी प्या.","Descansa en un cuarto oscuro y tranquilo y bebe a sorbos."],
  see:["This is new for you, or it is unusually strong or frequent.","ऐसा पहली बार हो, या दर्द असामान्य रूप से तेज़ या बार-बार हो।","असे पहिल्यांदाच होत असेल, किंवा वेदना नेहमीपेक्षा तीव्र वा वारंवार असतील.","Es la primera vez, o es más fuerte o frecuente de lo habitual."]},
 {id:"cold",symptoms:["runnynose","sorethroat","cough","sneezing"],key:["runnynose","sorethroat","cough"],days:[0,1,2],causes:["sick"],
  name:["Common cold","सामान्य सर्दी-जुकाम","सामान्य सर्दी","Resfriado común"],
  care:["Rest, drink warm fluids and cover coughs and sneezes.","आराम करें, गरम तरल पिएँ और खाँसते-छींकते समय मुँह ढकें।","विश्रांती घ्या, कोमट पेये प्या आणि खोकताना-शिंकताना तोंड झाका.","Descansa, toma líquidos calientes y cúbrete al toser o estornudar."],
  see:["It lasts over 10 days, or fever or breathing trouble starts.","10 दिन से ज़्यादा रहे, या बुखार या साँस की तकलीफ़ हो।","10 दिवसांपेक्षा जास्त राहिल्यास, किंवा ताप वा श्वासाचा त्रास सुरू झाल्यास.","Dura más de 10 días o aparece fiebre o dificultad para respirar."]},
 {id:"viral",symptoms:["fever","bodyache","tired","cough","headache"],key:["fever"],days:[0,1],causes:["sick"],
  name:["Viral fever (flu-like)","वायरल बुखार (फ़्लू जैसा)","व्हायरल ताप (फ्लूसारखा)","Fiebre viral (tipo gripe)"],
  care:["Rest, drink plenty of fluids and check temperature. Avoid aspirin and ibuprofen unless a doctor says so, as fever can be dengue.","आराम करें, खूब तरल पिएँ और तापमान जाँचें। डॉक्टर के कहे बिना एस्पिरिन या आइबुप्रोफ़ेन न लें, क्योंकि बुखार डेंगू हो सकता है।","विश्रांती घ्या, भरपूर द्रव प्या आणि ताप मोजा. डॉक्टरांनी सांगितल्याशिवाय ॲस्पिरिन किंवा आयबुप्रोफेन घेऊ नका, कारण ताप डेंग्यूचा असू शकतो.","Descansa, bebe mucho líquido y mide la temperatura. Evita aspirina e ibuprofeno salvo indicación médica: la fiebre puede ser dengue."],
  see:["Fever lasts more than 2 days, is very high, or a rash appears.","बुखार 2 दिन से ज़्यादा रहे, बहुत तेज़ हो या चकत्ते निकलें।","ताप 2 दिवसांपेक्षा जास्त राहिल्यास, खूप जास्त असल्यास किंवा पुरळ आल्यास.","La fiebre dura más de 2 días, es muy alta o sale un sarpullido."]},
 {id:"allergy",symptoms:["sneezing","itchyeyes","runnynose"],key:["sneezing","itchyeyes"],days:[0,1,2,3],causes:["dust"],
  name:["Possible allergy","संभावित एलर्जी","संभाव्य ॲलर्जी","Posible alergia"],
  care:["Avoid the trigger, rinse your face and keep rooms dust-free.","कारण से दूर रहें, चेहरा धोएँ और कमरा धूल-मुक्त रखें।","कारणापासून दूर राहा, चेहरा धुवा आणि खोली धूळमुक्त ठेवा.","Evita el desencadenante, lávate la cara y limpia el polvo."],
  see:["It disturbs sleep, keeps returning, or you wheeze.","नींद में बाधा हो, बार-बार हो या साँस में सीटी आए।","झोपेत अडथळा येत असेल, वारंवार होत असेल किंवा श्वासात घरघर असेल.","Altera el sueño, se repite o tienes silbidos al respirar."]},
 {id:"muscle",symptoms:["legpain","backpain","bodyache"],key:["legpain","backpain","bodyache"],days:[0,1],causes:["exert","stress"],
  name:["Muscle strain","मांसपेशी में खिंचाव","स्नायू ताण","Distensión muscular"],
  care:["Rest the area, move gently and avoid heavy lifting.","उस हिस्से को आराम दें, हल्का चलें और भारी वज़न न उठाएँ।","त्या भागाला विश्रांती द्या, हलकी हालचाल करा आणि जड वजन उचलू नका.","Da reposo a la zona, muévete con suavidad y evita cargar peso."],
  see:["There is swelling, numbness, or pain after a fall.","सूजन या सुन्नपन हो, या गिरने के बाद दर्द हो।","सूज, बधीरपणा असेल, किंवा पडल्यानंतर दुखत असेल.","Hay hinchazón, adormecimiento o dolor tras una caída."]},
 {id:"cramp",symptoms:["legpain","thirst","tired"],key:["legpain"],days:[0,1],causes:["water","exert"],
  name:["Leg cramps","पैर में ऐंठन","पायात पेटके","Calambres en las piernas"],
  care:["Stretch the muscle slowly and drink enough water.","मांसपेशी को धीरे से खींचें और पर्याप्त पानी पिएँ।","स्नायू हळूवार ताणा आणि पुरेसे पाणी प्या.","Estira el músculo despacio y bebe suficiente agua."],
  see:["Cramps are frequent or the leg feels weak.","ऐंठन बार-बार हो या पैर कमज़ोर लगे।","पेटके वारंवार येत असतील किंवा पाय अशक्त वाटत असेल.","Los calambres son frecuentes o la pierna se siente débil."]},
 {id:"acidity",symptoms:["heartburn","stomachpain","nausea"],key:["heartburn","stomachpain"],days:[0,1,2],causes:["food","stress"],
  name:["Acidity or indigestion","एसिडिटी या अपच","आम्लपित्त किंवा अपचन","Acidez o indigestión"],
  care:["Eat small, light meals and do not lie down right after eating.","थोड़ा और हल्का खाएँ, खाने के तुरंत बाद न लेटें।","थोडे आणि हलके खा, जेवणानंतर लगेच आडवे होऊ नका.","Come poco y ligero y no te acuestes justo después."],
  see:["It happens often, swallowing is hard or you lose weight without trying.","अक्सर हो, निगलने में दिक्कत हो या बिना कोशिश वज़न घटे।","वारंवार होत असेल, गिळायला त्रास होत असेल किंवा आपोआप वजन घटत असेल.","Es frecuente, cuesta tragar o pierdes peso sin querer."]},
 {id:"gastro",symptoms:["diarrhoea","nausea","stomachpain","fever"],key:["diarrhoea","nausea"],days:[0,1],causes:["food","sick"],
  name:["Stomach infection","पेट का संक्रमण","पोटाचा संसर्ग","Infección estomacal"],
  care:["Take small frequent sips of oral rehydration solution (ORS), mixed as the packet says.","ORS घोल थोड़ा-थोड़ा बार-बार पिएँ; पैकेट के निर्देश अनुसार घोलें।","ORS द्रावण थोडे थोडे वारंवार प्या; पाकिटावरील सूचनेनुसार बनवा.","Bebe sorbos frecuentes de suero oral, preparado como indique el sobre."],
  see:["You cannot keep fluids down, pass very little urine, or it lasts over 2 days.","पानी न टिके, पेशाब बहुत कम हो या 2 दिन से ज़्यादा रहे।","पाणी पोटात टिकत नसेल, लघवी खूप कमी होत असेल किंवा 2 दिवसांपेक्षा जास्त राहिल्यास.","No retienes líquidos, orinas muy poco o dura más de 2 días."]},
 {id:"dehydration",symptoms:["thirst","dizzy","tired","headache"],key:["thirst","dizzy"],days:[0,1],causes:["water","exert"],
  name:["Mild dehydration","हल्का निर्जलीकरण (पानी की कमी)","सौम्य निर्जलीकरण","Deshidratación leve"],
  care:["Move to a cool place and sip water or ORS.","ठंडी जगह पर जाएँ और थोड़ा-थोड़ा पानी या ORS पिएँ।","थंड ठिकाणी जा आणि थोडे थोडे पाणी किंवा ORS प्या.","Ve a un sitio fresco y bebe agua o suero oral a sorbos."],
  see:["Dizziness continues or you pass very little urine.","चक्कर बने रहें या पेशाब बहुत कम हो।","चक्कर येत राहिल्यास किंवा लघवी खूप कमी होत असल्यास.","El mareo sigue o orinas muy poco."]}
];
