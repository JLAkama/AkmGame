// ===== Données des personnages =====
// [nom, genre, espèce, affiliations[], origines[], alignement, lieux[], année 1ère apparition (comics), couleur]
const RAW = [
  ["Spider-Man", "Masculin", "Humain", ["Avengers"], ["Science"], "Héros", ["New York"], 1962, "#d21f2b"],
  ["Iron Man", "Masculin", "Humain", ["Avengers"], ["Technologie"], "Héros", ["New York"], 1963, "#b8860b"],
  ["Captain America", "Masculin", "Humain", ["Avengers"], ["Science"], "Héros", ["New York"], 1941, "#1f4fa8"],
  ["Thor", "Masculin", "Dieu", ["Avengers"], ["Divin"], "Héros", ["Asgard"], 1962, "#5b7fbf"],
  ["Hulk", "Masculin", "Humain", ["Avengers"], ["Science"], "Héros", ["USA"], 1962, "#3c8d2f"],
  ["Black Widow", "Féminin", "Humain", ["Avengers", "S.H.I.E.L.D."], ["Entraînement"], "Héros", ["Russie"], 1964, "#222"],
  ["Hawkeye", "Masculin", "Humain", ["Avengers", "S.H.I.E.L.D."], ["Entraînement"], "Héros", ["USA"], 1964, "#5d2a8a"],
  ["Black Panther", "Masculin", "Humain", ["Avengers"], ["Magie", "Technologie"], "Héros", ["Wakanda"], 1966, "#3a2a5a"],
  ["Doctor Strange", "Masculin", "Humain", ["Défenseurs"], ["Magie"], "Héros", ["New York"], 1963, "#8e1b2b"],
  ["Scarlet Witch", "Féminin", "Humain", ["Avengers"], ["Magie"], "Héros", ["Europe"], 1964, "#a3122b"],
  ["Vision", "Masculin", "Androïde", ["Avengers"], ["Technologie"], "Héros", ["USA"], 1968, "#7a8c2a"],
  ["Ant-Man", "Masculin", "Humain", ["Avengers"], ["Science"], "Héros", ["USA"], 1979, "#9b1c1c"],
  ["Wasp", "Féminin", "Humain", ["Avengers"], ["Science"], "Héros", ["USA"], 1963, "#c79a12"],
  ["Captain Marvel", "Féminin", "Hybride", ["Avengers"], ["Cosmique"], "Héros", ["USA", "Espace"], 1968, "#1f3f8f"],
  ["Falcon", "Masculin", "Humain", ["Avengers"], ["Technologie"], "Héros", ["New York"], 1969, "#8c1c2a"],
  ["Winter Soldier", "Masculin", "Humain", ["Avengers", "Hydra"], ["Science", "Technologie"], "Anti-héros", ["USA", "Russie"], 1941, "#44515e"],
  ["She-Hulk", "Féminin", "Humain", ["Avengers"], ["Science"], "Héros", ["USA"], 1980, "#4fa83d"],
  ["Shang-Chi", "Masculin", "Humain", ["Avengers"], ["Entraînement"], "Héros", ["Chine"], 1973, "#b02020"],
  ["Ms. Marvel", "Féminin", "Inhumain", ["Avengers"], ["Terrigenèse"], "Héros", ["USA"], 2013, "#2a4fa0"],
  ["Moon Knight", "Masculin", "Humain", ["Solo"], ["Divin"], "Héros", ["New York"], 1975, "#8f96a8"],
  ["Nick Fury", "Masculin", "Humain", ["S.H.I.E.L.D."], ["Entraînement"], "Héros", ["USA"], 1963, "#30333d"],
  ["Wolverine", "Masculin", "Mutant", ["X-Men"], ["Mutation", "Science"], "Héros", ["Canada"], 1974, "#d1a316"],
  ["Cyclope", "Masculin", "Mutant", ["X-Men"], ["Mutation"], "Héros", ["USA"], 1963, "#1e4c9a"],
  ["Jean Grey", "Féminin", "Mutant", ["X-Men"], ["Mutation", "Cosmique"], "Héros", ["USA"], 1963, "#2d8a3a"],
  ["Tornade", "Féminin", "Mutant", ["X-Men"], ["Mutation"], "Héros", ["Kenya"], 1975, "#6b6f80"],
  ["Professeur X", "Masculin", "Mutant", ["X-Men"], ["Mutation"], "Héros", ["USA"], 1963, "#3d3d6b"],
  ["Malicia", "Féminin", "Mutant", ["X-Men"], ["Mutation"], "Héros", ["USA"], 1981, "#2c7a3e"],
  ["Gambit", "Masculin", "Mutant", ["X-Men"], ["Mutation"], "Héros", ["USA"], 1990, "#7a2a5c"],
  ["Magneto", "Masculin", "Mutant", ["Confrérie"], ["Mutation"], "Vilain", ["Europe"], 1963, "#8a1a6a"],
  ["Mystique", "Féminin", "Mutant", ["Confrérie"], ["Mutation"], "Vilain", ["USA"], 1978, "#1f5fa8"],
  ["Deadpool", "Masculin", "Humain", ["X-Force"], ["Science"], "Anti-héros", ["Canada"], 1991, "#a01020"],
  ["Loki", "Masculin", "Dieu", ["Solo"], ["Magie", "Divin"], "Vilain", ["Asgard"], 1962, "#2a7a3a"],
  ["Hela", "Féminin", "Dieu", ["Solo"], ["Magie", "Divin"], "Vilain", ["Asgard"], 1964, "#1d3a24"],
  ["Thanos", "Masculin", "Éternel", ["Ordre Noir"], ["Cosmique"], "Vilain", ["Espace"], 1973, "#6b3fa0"],
  ["Star-Lord", "Masculin", "Hybride", ["Gardiens de la Galaxie"], ["Technologie"], "Héros", ["Espace"], 1976, "#8a3a1a"],
  ["Gamora", "Féminin", "Alien", ["Gardiens de la Galaxie"], ["Entraînement"], "Héros", ["Espace"], 1975, "#2f8a4a"],
  ["Groot", "Masculin", "Alien", ["Gardiens de la Galaxie"], ["Biologie"], "Héros", ["Espace"], 1960, "#6b4a2a"],
  ["Rocket Raccoon", "Masculin", "Animal", ["Gardiens de la Galaxie"], ["Science"], "Héros", ["Espace"], 1976, "#8a6a3a"],
  ["Drax", "Masculin", "Alien", ["Gardiens de la Galaxie"], ["Cosmique"], "Héros", ["Espace"], 1973, "#3a6a6a"],
  ["Silver Surfer", "Masculin", "Alien", ["Solo"], ["Cosmique"], "Héros", ["Espace"], 1966, "#8f9aa8"],
  ["Daredevil", "Masculin", "Humain", ["Défenseurs"], ["Science", "Entraînement"], "Héros", ["New York"], 1964, "#9a1010"],
  ["Luke Cage", "Masculin", "Humain", ["Défenseurs"], ["Science"], "Héros", ["New York"], 1972, "#c9a21a"],
  ["Jessica Jones", "Féminin", "Humain", ["Défenseurs"], ["Science"], "Héros", ["New York"], 2001, "#4a4a6a"],
  ["Punisher", "Masculin", "Humain", ["Solo"], ["Entraînement"], "Anti-héros", ["New York"], 1974, "#1a1a1a"],
  ["Venom", "Masculin", "Symbiote", ["Solo"], ["Symbiote"], "Anti-héros", ["New York"], 1988, "#111"],
  ["Green Goblin", "Masculin", "Humain", ["Sinister Six"], ["Science"], "Vilain", ["New York"], 1964, "#3a7a2a"],
  ["Doctor Doom", "Masculin", "Humain", ["Solo"], ["Magie", "Technologie"], "Vilain", ["Latvérie"], 1962, "#3d5a3a"],
  ["Mister Fantastic", "Masculin", "Humain", ["Fantastic Four"], ["Cosmique"], "Héros", ["New York"], 1961, "#2a5ab0"],
  ["Invisible Woman", "Féminin", "Humain", ["Fantastic Four"], ["Cosmique"], "Héros", ["New York"], 1961, "#3a6ac0"],
  ["Human Torch", "Masculin", "Humain", ["Fantastic Four"], ["Cosmique"], "Héros", ["New York"], 1961, "#e0661a"],
  ["La Chose", "Masculin", "Humain", ["Fantastic Four"], ["Cosmique"], "Héros", ["New York"], 1961, "#c4641a"],
  ["Ultron", "Masculin", "Androïde", ["Solo"], ["Technologie"], "Vilain", ["USA"], 1968, "#7a7f8a"],
  ["Red Skull", "Masculin", "Humain", ["Hydra"], ["Science"], "Vilain", ["Europe"], 1941, "#a01818"],
  ["Kang", "Masculin", "Humain", ["Solo"], ["Technologie"], "Vilain", ["Futur"], 1964, "#5a2a8a"],
];

const CHARACTERS = RAW.map(([name, gender, species, affiliation, origin, alignment, place, year, color]) =>
  ({ name, gender, species, affiliation, origin, alignment, place, year, color }));

// ===== Utilitaires =====
const $ = (id) => document.getElementById(id);
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const initials = (name) => name.replace(/[^A-Za-zÀ-ÿ\s-]/g, "").split(/[\s-]+/).filter(Boolean).map(w => w[0]).join("").slice(0, 2).toUpperCase();
const todayKey = (offset = 0) => {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};
function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const dailyCharacter = (offset = 0) => CHARACTERS[hash("marveldle-" + todayKey(offset)) % CHARACTERS.length];

const store = {
  get(k, def) { try { const v = localStorage.getItem("marveldle:" + k); return v ? JSON.parse(v) : def; } catch { return def; } },
  set(k, v) { try { localStorage.setItem("marveldle:" + k, JSON.stringify(v)); } catch {} },
};

// ===== État =====
let mode = "daily";
let target = dailyCharacter();
let guesses = [];
let won = false;

// ===== Comparaison =====
function compareList(a, b) {
  const A = Array.isArray(a) ? a : [a], B = Array.isArray(b) ? b : [b];
  const same = A.length === B.length && A.every(x => B.includes(x));
  if (same) return "correct";
  return A.some(x => B.includes(x)) ? "partial" : "wrong";
}

function avatarHTML(c) {
  return `<div class="avatar" style="background:linear-gradient(135deg, ${c.color}, #000)">${initials(c.name)}</div>`;
}

function renderRow(c, animate = true) {
  const row = document.createElement("div");
  row.className = "row";
  const cells = [
    { cls: "portrait", html: avatarHTML(c) + `<span class="name">${c.name}</span>` },
    { cls: compareList(c.gender, target.gender), html: c.gender },
    { cls: compareList(c.species, target.species), html: c.species },
    { cls: compareList(c.affiliation, target.affiliation), html: c.affiliation.join(", ") },
    { cls: compareList(c.origin, target.origin), html: c.origin.join(", ") },
    { cls: compareList(c.alignment, target.alignment), html: c.alignment },
    { cls: compareList(c.place, target.place), html: c.place.join(", ") },
    {
      cls: c.year === target.year ? "correct" : `wrong arrow ${c.year < target.year ? "up" : "down"}`,
      html: c.year,
    },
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
    do { next = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)]; } while (next === target);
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
    li.innerHTML = avatarHTML(c) + c.name;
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
$("yesterday").textContent = dailyCharacter(-1).name;
setMode("daily");
