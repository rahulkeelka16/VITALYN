// Login and saved symptom checks, using Firebase. Does nothing until firebase-config.js is filled in.
const config = window.FIREBASE_CONFIG;
const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";
const box = document.querySelector("#account");
let fb = null, user = null, status = config ? "loading" : "off", message = "", version = 0;

const note = key => el("p", { role: "status" }, tr(key));
const button = (label, onclick, kind = "") => el("button", { type: "button", class: "btn " + kind, onclick }, tr(label));

function fail(error) {
  console.error(error);
  const code = String(error && error.code);
  message = /invalid-credential|wrong-password|user-not-found/.test(code) ? "errLogin"
    : /email-already/.test(code) ? "errUsed"
    : /weak-password/.test(code) ? "errWeak"
    : /invalid-email|missing-email/.test(code) ? "errEmail"
    : /requires-recent-login/.test(code) ? "errRecent" : "errOther";
  draw();
}
const run = task => () => { message = ""; task().catch(fail); };

const checks = () => fb.collection(fb.db, "users", user.uid, "checks");

// Share a lesson: the public record holds only the words, the symptom and a count.
async function shareLesson({ words, symptom }) {
  const key = symptom + "_" + words;
  const batch = fb.writeBatch(fb.db);
  batch.set(fb.doc(fb.db, "users", user.uid, "lessons", key), { createdAt: fb.serverTimestamp() });
  batch.set(fb.doc(fb.db, "lessons", key), { words, symptom, count: fb.increment(1) }, { merge: true });
  await batch.commit();
}
document.addEventListener("vitalyn:lesson", event => {
  if (!user) return;
  shareLesson(event.detail).then(() => { state.taught = "taughtAll"; render(); }).catch(console.error);
});

async function removeLessons() {
  const found = await fb.getDocs(fb.collection(fb.db, "users", user.uid, "lessons"));
  for (const d of found.docs) {
    const batch = fb.writeBatch(fb.db);
    batch.delete(d.ref);
    batch.set(fb.doc(fb.db, "lessons", d.id), { count: fb.increment(-1) }, { merge: true });
    await batch.commit();
  }
  Learn.forget();
}

async function removeAll() {
  const found = await fb.getDocs(checks());
  await Promise.all(found.docs.map(d => fb.deleteDoc(d.ref)));
}

function loginForm() {
  const email = el("input", { id: "email", type: "email", autocomplete: "email", required: true });
  const pass = el("input", { id: "password", type: "password", autocomplete: "current-password", minlength: "8", required: true });
  const agree = el("input", { id: "agree", type: "checkbox" });
  const needAgree = () => { if (agree.checked) return false; message = "errAgree"; draw(); return true; };
  return [
    el("h2", {}, tr("navLogin")),
    el("label", { class: "field" }, tr("email"), email),
    el("label", { class: "field" }, tr("password"), pass),
    el("div", { class: "actions" },
      button("navLogin", run(() => fb.signInWithEmailAndPassword(fb.auth, email.value, pass.value))),
      button("signup", () => {
        if (needAgree()) return;
        if (pass.value.length < 8) { message = "errWeak"; return draw(); }
        run(() => fb.createUserWithEmailAndPassword(fb.auth, email.value, pass.value))();
      }, "ghost")),
    el("label", { class: "check" }, agree, tr("consent")),
    el("div", { class: "actions" },
      button("google", () => { if (!needAgree()) run(() => fb.signInWithPopup(fb.auth, new fb.GoogleAuthProvider()))(); }, "ghost"),
      button("forgot", run(async () => { await fb.sendPasswordResetEmail(fb.auth, email.value); message = "resetSent"; draw(); }), "ghost"))
  ];
}

async function savedList(mine) {
  const list = el("div", {});
  const found = await fb.getDocs(fb.query(checks(), fb.orderBy("createdAt", "desc"), fb.limit(50)));
  if (mine !== version) return list;
  if (found.empty) list.append(note("noSaved"));
  for (const d of found.docs) {
    const c = d.data();
    list.append(el("article", { class: "result" },
      el("h3", {}, c.createdAt ? c.createdAt.toDate().toLocaleString(LANGS[lang][0]) : ""),
      el("p", {}, c.symptoms.filter(id => SYMPTOMS[id]).map(id => SYMPTOMS[id].label[lang]).join(", ")),
      el("p", {}, [c.days >= 0 && tr("d" + c.days), c.cause !== "unknown" && tr("c_" + c.cause)].filter(Boolean).join(" · ")),
      button("remove", run(async () => { await fb.deleteDoc(d.ref); draw(); }), "ghost")));
  }
  return list;
}

// The account page.
function drawAccount() {
  if (!box) return;
  const mine = version;
  const extra = message ? [note(message)] : [];
  if (status !== "ready") return box.replaceChildren(el("h2", {}, tr("navLogin")),
    note(status === "off" ? "notSetUp" : status === "loading" ? "loading" : "errOther"));
  if (!user) return box.replaceChildren(...loginForm(), ...extra);
  const slot = el("div", {}, note("loading"));
  box.replaceChildren(
    el("h2", {}, tr("myChecks")),
    el("p", {}, user.email),
    ...extra, slot,
    el("div", { class: "actions" },
      button("logout", run(() => fb.signOut(fb.auth))),
      button("deleteAccount", run(async () => {
        if (!confirm(tr("sure"))) return;
        // Firebase only deletes an account after a recent login, so check that before removing data.
        if (Date.now() - Date.parse(user.metadata.lastSignInTime) > 4 * 60 * 1000) throw { code: "auth/requires-recent-login" };
        await removeAll();
        await removeLessons().catch(console.error);
        await fb.deleteUser(user);
      }), "ghost")));
  savedList(mine).then(list => mine === version && slot.replaceChildren(list)).catch(fail);
}

// The "save" area under the results on the symptom page.
function drawSave() {
  const slot = document.querySelector("#save");
  if (!slot || status !== "ready") return;
  if (!user) return slot.replaceChildren(el("a", { href: "account.html", target: "_blank", rel: "noopener" }, tr("loginToSave")));
  const save = button("save", async () => {
    save.disabled = true;
    try {
      await fb.addDoc(checks(), { symptoms: state.symptoms, days: state.days, cause: state.cause, createdAt: fb.serverTimestamp() });
      save.textContent = tr("saved");
    } catch (error) {
      console.error(error);
      save.disabled = false;
      slot.append(note("errOther"));
    }
  });
  slot.replaceChildren(el("p", {}, tr("saveNote")), save);
}

function draw() { version++; drawAccount(); drawSave(); }

// app.js announces each redraw, including language changes.
document.addEventListener("vitalyn:render", draw);
draw();

if (config) {
  try {
    const [app, auth, store] = await Promise.all(["app", "auth", "firestore"].map(n => import(`${SDK}firebase-${n}.js`)));
    const instance = app.initializeApp(config);
    fb = { ...auth, ...store, auth: auth.getAuth(instance), db: store.getFirestore(instance) };
    fb.getDocs(fb.query(fb.collection(fb.db, "lessons"), fb.where("count", ">=", 3), fb.limit(500)))
      .then(found => Learn.setShared(found.docs.map(d => d.data())))
      .catch(console.error);
    fb.onAuthStateChanged(fb.auth, u => { user = u; status = "ready"; message = ""; draw(); });
  } catch (error) {
    status = "failed";
    fail(error);
  }
}
