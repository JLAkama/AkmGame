// ===== Données des personnages =====
// Elles viennent de notre API Flask (/api/personnages), qui lit bd/personnages.json.
// Ce fichier est généré par generer_personnages.py à partir de la SuperHero API.
const URL_PERSONNAGES = "/api/personnages";
let CHARACTERS = [];


// ===== Utilitaires =====
const $ = (id) => document.getElementById(id);
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const initials = (name) => name.replace(/[^A-Za-zÀ-ÿ\s-]/g, "").split(/[\s-]+/).filter(Boolean).map(w => w[0]).join("").slice(0, 2).toUpperCase();
function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

// ===== Le jour (heure de Paris) =====
// Tout le monde change de personnage à minuit heure de Paris,
// quel que soit le fuseau horaire de l'ordinateur du joueur.
const FUSEAU = "Europe/Paris";
const JOUR_MS = 24 * 60 * 60 * 1000;

// Date de Paris au format "2026-12-05" (offset = -1 pour hier)
const todayKey = (offset = 0) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: FUSEAU, year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date(Date.now() + offset * JOUR_MS));

// Numéro du jour (1 de plus chaque jour)
const dayNumber = (key) => Math.round(Date.parse(key + "T00:00:00Z") / JOUR_MS);

// Secondes restantes avant minuit à Paris
function secondsUntilMidnight() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: FUSEAU, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type) => Number(parts.find(p => p.type === type).value);
  return 24 * 3600 - (get("hour") * 3600 + get("minute") * 60 + get("second"));
}

// ===== Personnage du jour =====
// Le personnage mystère est toujours un personnage connu ("popular" dans le JSON)
const mysteryPool = () => CHARACTERS.filter(c => c.popular);

// Générateur pseudo-aléatoire avec graine : il donne toujours la même suite de nombres
function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// On mélange les personnages connus UNE fois, toujours de la même façon,
// puis on avance d'une case par jour : aucun personnage ne revient
// avant que tous les autres soient passés.
let dailyOrder = null;
function getDailyOrder() {
  if (!dailyOrder) {
    const random = seededRandom(hash("marveldle"));
    dailyOrder = [...mysteryPool()];
    for (let i = dailyOrder.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [dailyOrder[i], dailyOrder[j]] = [dailyOrder[j], dailyOrder[i]];
    }
  }
  return dailyOrder;
}
const dailyCharacter = (offset = 0) => {
  const order = getDailyOrder();
  return order[dayNumber(todayKey(offset)) % order.length];
};

const store = {
  get(k, def) { try { const v = localStorage.getItem("marveldle:" + k); return v ? JSON.parse(v) : def; } catch { return def; } },
  set(k, v) { try { localStorage.setItem("marveldle:" + k, JSON.stringify(v)); } catch {} },
};

// ===== État =====
let mode = "daily";
let target = null; // choisi une fois les personnages chargés
let guesses = [];
let won = false;

// ===== Comparaison =====
function compareList(a, b) {
  const A = Array.isArray(a) ? a : [a], B = Array.isArray(b) ? b : [b];
  const same = A.length === B.length && A.every(x => B.includes(x));
  if (same) return "correct";
  return A.some(x => B.includes(x)) ? "partial" : "wrong";
}

// Case avec flèche : ▲ si la valeur cherchée est plus grande, ▼ si plus petite
function arrowCell(value, targetValue) {
  return {
    cls: value === targetValue ? "correct" : `wrong arrow ${value < targetValue ? "up" : "down"}`,
    html: value,
  };
}

// Image du personnage (si l'image ne charge pas, on affiche ses initiales)
function avatarHTML(c, small = false) {
  const src = small ? c.thumb : c.image;
  return `<div class="avatar" data-initials="${initials(c.name)}">
    <img src="${src}" alt="" loading="lazy" onerror="this.parentNode.textContent = this.parentNode.dataset.initials">
  </div>`;
}

function renderRow(c, animate = true) {
  const row = document.createElement("div");
  row.className = "row";
  const cells = [
    { cls: "portrait", html: avatarHTML(c) + `<span class="name">${c.name}</span>` },
    { cls: compareList(c.gender, target.gender), html: c.gender },
    { cls: compareList(c.species, target.species), html: c.species },
    { cls: compareList(c.affiliation, target.affiliation), html: c.affiliation.join(", ") },
    { cls: compareList(c.alignment, target.alignment), html: c.alignment },
    { cls: compareList(c.hair, target.hair), html: c.hair.join(", ") },
    arrowCell(c.strength, target.strength),
    arrowCell(c.year, target.year),
  ];
  cells.forEach((cell, i) => {
    const div = document.createElement("div");
    div.className = "cell " + cell.cls;
    div.innerHTML = `<span>${cell.html}</span>`;
    div.style.animationDelay = animate ? `${i * 0.28}s` : "0s";
    row.appendChild(div);
  });
  $("rows").prepend(row);
  toggleBoard(true);
}

// ===== Logique de jeu =====
function submitGuess(name) {
  if (won) return;
  const c = CHARACTERS.find(ch => norm(ch.name) === norm(name))
    || CHARACTERS.find(ch => norm(ch.name).startsWith(norm(name)) && norm(name).length > 1 && !guesses.includes(ch.name));
  const input = $("guess-input");
  if (!c || guesses.includes(c.name)) {
    input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake");
    return;
  }
  guesses.push(c.name);
  renderRow(c);
  input.value = "";
  closeSuggestions();
  $("tries").textContent = guesses.length;

  if (c.name === target.name) {
    won = true;
    setTimeout(showWin, 8 * 280 + 300);
    recordWin();
  }
  saveDaily();
}

function showWin() {
  $("win-name").textContent = target.name;
  $("win-tries").textContent = guesses.length;
  $("win").classList.remove("hidden");
  $("guess-input").disabled = true;
  $("win").scrollIntoView({ behavior: "smooth", block: "center" });
}

function recordWin() {
  const stats = store.get("stats", { played: 0, totalTries: 0, streak: 0, best: 0, lastWin: null });
  stats.played++;
  stats.totalTries += guesses.length;
  if (mode === "daily") {
    stats.streak = stats.lastWin === todayKey(-1) ? stats.streak + 1 : 1;
    stats.lastWin = todayKey();
    stats.best = Math.max(stats.best, stats.streak);
  }
  store.set("stats", stats);
}

function toggleBoard(show) {
  $("board").classList.toggle("hidden", !show);
}

function saveDaily() {
  if (mode === "daily") store.set("daily", { day: todayKey(), guesses });
}

function resetBoard() {
  guesses = []; won = false;
  $("rows").innerHTML = "";
  toggleBoard(false);
  $("tries").textContent = 0;
  $("win").classList.add("hidden");
  $("guess-input").disabled = false;
  $("guess-input").value = "";
}

function setMode(m) {
  mode = m;
  document.querySelectorAll(".mode").forEach(b => b.classList.toggle("active", b.dataset.mode === m));
  resetBoard();
  if (m === "daily") {
    target = dailyCharacter();
    $("intro-text").textContent = "Trouve le personnage du jour !";
    $("mode-label").textContent = "mode Classique";
    const saved = store.get("daily", null);
    if (saved && saved.day === todayKey()) {
      saved.guesses.forEach(n => {
        const c = CHARACTERS.find(ch => ch.name === n);
        if (c) { guesses.push(n); renderRow(c, false); }
      });
      $("tries").textContent = guesses.length;
      if (guesses.includes(target.name)) { won = true; showWin(); }
    }
  } else {
    let next;
    const pool = mysteryPool();
    do { next = pool[Math.floor(Math.random() * pool.length)]; } while (next === target);
    target = next;
    $("intro-text").textContent = "Trouve le personnage mystère !";
    $("mode-label").textContent = "mode Infini";
  }
  $("guess-input").focus();
}

// ===== Autocomplétion =====
let activeIndex = -1;
function closeSuggestions() { $("suggestions").classList.remove("open"); activeIndex = -1; }

function updateSuggestions() {
  const q = norm($("guess-input").value);
  const list = $("suggestions");
  list.innerHTML = "";
  activeIndex = -1;
  if (!q) return closeSuggestions();
  const matches = CHARACTERS
    .filter(c => !guesses.includes(c.name) && norm(c.name).includes(q))
    .sort((a, b) => norm(a.name).indexOf(q) - norm(b.name).indexOf(q))
    .slice(0, 8);
  if (!matches.length) return closeSuggestions();
  matches.forEach(c => {
    const li = document.createElement("li");
    li.innerHTML = avatarHTML(c, true) + c.name;
    li.dataset.name = c.name;
    li.addEventListener("mousedown", (e) => { e.preventDefault(); submitGuess(c.name); });
    list.appendChild(li);
  });
  list.classList.add("open");
}

$("guess-input").addEventListener("input", updateSuggestions);
$("guess-input").addEventListener("blur", () => setTimeout(closeSuggestions, 100));
$("guess-input").addEventListener("keydown", (e) => {
  const items = [...$("suggestions").querySelectorAll("li")];
  if (!items.length) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    activeIndex = (activeIndex + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items.forEach((li, i) => li.classList.toggle("active", i === activeIndex));
  }
});

$("guess-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const items = [...$("suggestions").querySelectorAll("li")];
  const pick = items[activeIndex] || ($("suggestions").classList.contains("open") ? items[0] : null);
  submitGuess(pick ? pick.dataset.name :$("guess-input").value);
});

// ===== Boutons =====
document.querySelectorAll(".mode").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));
$("btn-replay").addEventListener("click", () => setMode("endless"));

// ===== Initialisation =====
// fetch() est asynchrone : on attend d'avoir les personnages avant de lancer le jeu.
async function demarrer() {
  try {
    const reponse = await fetch(URL_PERSONNAGES);
    if (!reponse.ok) throw new Error(`Erreur HTTP ${reponse.status}`);
    CHARACTERS = await reponse.json();
  } catch (erreur) {
    console.error("Impossible de charger les personnages :", erreur);
    $("intro-text").textContent = "Impossible de charger les personnages 😢";
    $("guess-input").disabled = true;
    return;
  }
  $("yesterday").textContent = dailyCharacter(-1).name;
  setMode("daily");
  startCountdown();
}

// ===== Minuit : compte à rebours + nouveau personnage =====
function startCountdown() {
  let currentDay = todayKey();
  const pad = (n) => String(n).padStart(2, "0");

  const tick = () => {
    // Nouveau jour ? (page restée ouverte pendant minuit)
    if (todayKey() !== currentDay) {
      currentDay = todayKey();
      $("yesterday").textContent = dailyCharacter(-1).name;
      if (mode === "daily") setMode("daily"); // charge le nouveau personnage
    }
    const s = secondsUntilMidnight();
    $("countdown").textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  };

  tick();
  setInterval(tick, 1000);
}

demarrer();
