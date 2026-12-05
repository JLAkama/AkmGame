"""
Génère bd/personnages.json à partir de la SuperHero API (akabab).

Lancer :  uv run generer_personnages.py

Étapes :
1. on appelle l'API une seule fois (tous les personnages) ;
2. on garde les personnages Marvel ;
3. on traduit et nettoie chaque champ pour le jeu ;
4. on enregistre le résultat dans bd/personnages.json.
Le jeu lit ensuite ce fichier via la route Flask /api/personnages.
"""

import json
import re
from pathlib import Path

import requests

URL_API = "https://akabab.github.io/superhero-api/api/all.json"
FICHIER_SORTIE = Path(__file__).parent / "bd" / "personnages.json"

# Bizarrerie de l'API : pour certains personnages Marvel, le champ "publisher"
# contient un autre nom du héros au lieu de "Marvel Comics" (ex. Thor -> "Rune King Thor").
# On liste ici ces valeurs pour ne pas perdre ces personnages.
EDITEURS_MARVEL = {
    "Marvel Comics", "Rune King Thor", "Evil Deadpool", "Deadpool", "Anti-Venom",
    "Anti-Vision", "Binary", "Phoenix", "Jean Grey", "Giant-Man", "Ant-Man",
    "Iron Lad", "Power Man", "Power Woman", "Goliath", "Archangel", "Angel",
    "Tempest", "Angel Salvadore", "Toxin", "Meltdown", "Boom-Boom", "Gemini V",
    "She-Thing", "Ms Marvel II", "Spider-Carnage", "Venom III", "Scorpion",
    "Vindicator II", "Thunderbird II",
}

# ---------------------------------------------------------------------------
# Traductions (anglais -> français)
# ---------------------------------------------------------------------------

GENRES = {"Male": "Masculin", "Female": "Féminin"}

ALIGNEMENTS = {"good": "Héros", "bad": "Vilain", "neutral": "Neutre"}

CHEVEUX = {
    "black": "Noir",
    "brown": "Brun",
    "brownn": "Brun",  # faute de frappe dans l'API
    "no hair": "Chauve",
    "blond": "Blond",
    "strawberry blond": "Blond vénitien",
    "red": "Roux",
    "auburn": "Auburn",
    "white": "Blanc",
    "grey": "Gris",
    "silver": "Argenté",
    "green": "Vert",
    "purple": "Violet",
    "blue": "Bleu",
    "orange": "Orange",
    "pink": "Rose",
    "magenta": "Magenta",
    "yellow": "Jaune",
    "gold": "Doré",
    "indigo": "Indigo",
}

# Espèces de l'API regroupées en grandes familles (le reste devient "Alien")
ESPECES = {
    "Human": "Humain",
    "Human / Radiation": "Humain",
    "Human / Altered": "Humain",
    "Human / Cosmic": "Humain",
    "Human-Kree": "Hybride",
    "Human-Spartoi": "Hybride",
    "Mutant": "Mutant",
    "Mutant / Clone": "Mutant",
    "Inhuman": "Inhumain",
    "Asgardian": "Dieu",
    "God / Eternal": "Dieu",
    "Eternal": "Dieu",
    "Demi-God": "Dieu",
    "Frost Giant": "Géant",
    "Demon": "Démon",
    "Neyaphem": "Démon",
    "Cosmic Entity": "Entité cosmique",
    "Cyborg": "Machine",
    "Android": "Machine",
    "Symbiote": "Symbiote",
    "Vampire": "Vampire",
    "Clone": "Clone",
    "Animal": "Animal",
    "Atlantean": "Atlante",
}

# Équipes reconnues dans le texte "groupAffiliation" (texte cherché -> nom affiché)
EQUIPES = [
    ("Avengers", "Avengers"),
    ("X-Men", "X-Men"),
    ("X-Force", "X-Force"),
    ("X-Factor", "X-Factor"),
    ("New Mutants", "Nouveaux Mutants"),
    ("Fantastic Four", "Fantastic Four"),
    ("Guardians of the Galaxy", "Gardiens de la Galaxie"),
    ("S.H.I.E.L.D.", "S.H.I.E.L.D."),
    ("Defenders", "Défenseurs"),
    ("Thunderbolts", "Thunderbolts"),
    ("Hydra", "Hydra"),
    ("A.I.M.", "A.I.M."),
    ("Masters of Evil", "Maîtres du Mal"),
    ("Sinister Six", "Sinister Six"),
    ("Brotherhood", "Confrérie des mutants"),
    ("Hellfire Club", "Club des Damnés"),
    ("Weapon X", "Arme X"),
    ("Morlocks", "Morlocks"),
    ("Excalibur", "Excalibur"),
    ("Alpha Flight", "Alpha Flight"),
    ("Inhuman", "Inhumains"),
    ("Illuminati", "Illuminati"),
    ("Nova Corps", "Nova Corps"),
    ("Heralds of Galactus", "Hérauts de Galactus"),
    ("Black Order", "Ordre Noir"),
    ("Hulk Family", "Famille Hulk"),
]

# L'API n'a pas d'année exploitable pour certains personnages connus :
# on la complète à la main (année de 1ère apparition dans les comics).
ANNEES_MANUELLES = {
    "Spider-Man": 1962, "Wolverine": 1974, "Magneto": 1963, "Loki": 1962,
    "Black Widow": 1964, "Hela": 1964, "Thanos": 1973, "Silver Surfer": 1966,
    "Punisher": 1974, "Mister Fantastic": 1961, "Invisible Woman": 1961,
    "She-Hulk": 1980, "Wasp": 1963, "Iceman": 1963, "Beast": 1963,
    "Nightcrawler": 1975, "Quicksilver": 1964, "Mystique": 1978,
    "Emma Frost": 1980, "Cable": 1990, "Elektra": 1981, "Odin": 1962,
    "Hercules": 1965, "Mephisto": 1968, "Abomination": 1967, "Lizard": 1963,
    "Vulture": 1963, "Rhino": 1966, "Taskmaster": 1980, "Mantis": 1973,
    "Havok": 1969, "Forge": 1984, "X-23": 2004, "Beta Ray Bill": 1983,
    "Ares": 1966, "MODOK": 1967, "Leader": 1964, "Shocker": 1967,
    "Beyonder": 1984, "Living Tribunal": 1967, "Hyperion": 1971,
    "Wonder Man": 1964, "Tigra": 1972, "Spider-Gwen": 2014, "Silk": 2014,
    "Warlock": 1967, "Ego": 1966, "Iron Monger": 1982,
    "Franklin Richards": 1968, "Cloak": 1982, "Dagger": 1982,
    "Callisto": 1983, "Multiple Man": 1975, "Sage": 1980, "Pyro": 1981,
    "Sebastian Shaw": 1980, "Mimic": 1966, "Vanisher": 1963,
    "Snowbird": 1979, "Siryn": 1981, "Negasonic Teenage Warhead": 2001,
    "Firelord": 1974, "Air-Walker": 1972, "Arachne": 1984,
    "Wolfsbane": 1982, "Feral": 1991, "Shatterstar": 1991,
    "Mr Immortal": 1989, "Marvel Girl": 1981, "Goblin Queen": 1983,
    "Machine Man": 1977, "Fin Fang Foom": 1961, "Venom": 1988,
    "Vision": 1968, "Captain Marvel": 1968, "Yellowjacket": 1968,
    "Scarlet Spider": 1975,
}


# Personnages assez connus pour être le personnage mystère.
# Tous les autres restent jouables comme essais, mais ne sont jamais à deviner.
POPULAIRES = {
    # Avengers
    "Spider-Man", "Iron Man", "Captain America", "Thor", "Hulk", "Black Widow",
    "Hawkeye", "Black Panther", "Doctor Strange", "Scarlet Witch", "Vision",
    "Ant-Man", "Wasp", "Captain Marvel", "Falcon", "Winter Soldier", "She-Hulk",
    "Shang-Chi", "Moon Knight", "Nick Fury", "War Machine", "Hercules",
    # X-Men et mutants
    "Wolverine", "Cyclops", "Jean Grey", "Storm", "Professor X", "Rogue",
    "Gambit", "Magneto", "Mystique", "Beast", "Iceman", "Nightcrawler",
    "Colossus", "Jubilee", "Psylocke", "Cable", "Deadpool", "Domino",
    "Juggernaut", "Sabretooth", "Apocalypse", "Emma Frost", "Quicksilver",
    "X-23", "Shadowcat", "Angel",
    # Cosmique / Asgard
    "Loki", "Hela", "Odin", "Thanos", "Gamora", "Groot", "Rocket Raccoon",
    "Star-Lord", "Drax the Destroyer", "Mantis", "Nebula", "Silver Surfer",
    "Galactus",
    # Rue / Défenseurs
    "Daredevil", "Luke Cage", "Jessica Jones", "Iron Fist", "Punisher",
    "Elektra", "Kingpin", "Ghost Rider", "Blade",
    # Univers Spider-Man
    "Venom", "Carnage", "Green Goblin", "Doctor Octopus", "Mysterio",
    "Vulture", "Lizard", "Rhino", "Sandman", "Kraven the Hunter", "Electro",
    "Black Cat", "Spider-Gwen", "Spider-Woman",
    # Fantastic Four et grands vilains
    "Doctor Doom", "Mister Fantastic", "Invisible Woman", "Human Torch",
    "Thing", "Ultron", "Red Skull", "Kang", "MODOK", "Abomination", "Namor",
    "Taskmaster",
}

# ---------------------------------------------------------------------------
# Fonctions de conversion
# ---------------------------------------------------------------------------

def traduire_cheveux(valeur):
    """'Brown / White' -> ['Brun', 'Blanc'] ; '-' (pas de cheveux : Groot, Ultron…) -> ['Aucun']."""
    if not valeur or valeur == "-":
        return ["Aucun"]
    couleurs = []
    for morceau in valeur.split("/"):
        cle = morceau.strip().lower()
        couleurs.append(CHEVEUX.get(cle, morceau.strip().capitalize()))
    return couleurs


def traduire_espece(valeur):
    if not valeur or valeur == "-":
        return "Inconnue"
    return ESPECES.get(valeur, "Alien")


def extraire_affiliations(texte):
    """Garde les équipes ACTUELLES : on coupe avant 'formerly' / 'former'."""
    if not texte or texte == "-":
        return ["Aucune"]
    actuel = re.split(r"\bformer(?:ly)?\b", texte, flags=re.IGNORECASE)[0]
    trouvees = []
    for cherche, affiche in EQUIPES:
        if cherche.lower() in actuel.lower() and affiche not in trouvees:
            trouvees.append(affiche)
    return trouvees or ["Aucune"]


def extraire_annee(nom, texte):
    """Cherche une année (1930-2029) dans 'Tales of Suspence #39 (March, 1963)'."""
    trouve = re.search(r"\b(19[3-9]\d|20[0-2]\d)\b", texte or "")
    if trouve:
        return int(trouve.group(1))
    return ANNEES_MANUELLES.get(nom)


def convertir(p):
    """Transforme un personnage de l'API au format du jeu (ou None si incomplet)."""
    nom = p["name"]
    apparence = p["appearance"]
    bio = p["biography"]

    genre = GENRES.get(apparence["gender"])
    cheveux = traduire_cheveux(apparence["hairColor"])
    annee = extraire_annee(nom, bio["firstAppearance"])
    alignement = ALIGNEMENTS.get(bio["alignment"])

    # Sans ces infos, le personnage n'est pas jouable : on l'ignore
    if not (genre and cheveux and annee and alignement):
        return None

    return {
        "id": p["id"],
        "name": nom,
        "gender": genre,
        "species": traduire_espece(apparence["race"]),
        "affiliation": extraire_affiliations(p["connections"]["groupAffiliation"]),
        "alignment": alignement,
        "hair": cheveux,
        "strength": p["powerstats"]["strength"],
        "year": annee,
        "popular": nom in POPULAIRES,
        "image": p["images"]["sm"],
        "thumb": p["images"]["xs"],
    }


# ---------------------------------------------------------------------------
# Programme principal
# ---------------------------------------------------------------------------

def main():
    print("Appel de l'API…")
    reponse = requests.get(URL_API, timeout=30)
    reponse.raise_for_status()  # stoppe le script si l'API renvoie une erreur
    tous = reponse.json()
    print(f"  {len(tous)} personnages reçus")

    marvel = [p for p in tous if p["biography"]["publisher"] in EDITEURS_MARVEL]
    print(f"  {len(marvel)} personnages Marvel")

    jouables, ignores = [], []
    for p in marvel:
        perso = convertir(p)
        if perso:
            jouables.append(perso)
        else:
            ignores.append(p["name"])

    # Tri par nom : l'ordre reste stable, donc le personnage du jour aussi
    jouables.sort(key=lambda perso: perso["name"].lower())

    FICHIER_SORTIE.parent.mkdir(exist_ok=True)
    with open(FICHIER_SORTIE, "w", encoding="utf-8") as f:
        json.dump(jouables, f, ensure_ascii=False, indent=2)

    print(f"  {len(jouables)} personnages jouables enregistrés dans {FICHIER_SORTIE}")
    print(f"  {len(ignores)} ignorés (données incomplètes) : {', '.join(ignores)}")

    # Vérifie que chaque nom de POPULAIRES existe bien (faute de frappe, personnage ignoré…)
    noms = {perso["name"] for perso in jouables}
    introuvables = sorted(POPULAIRES - noms)
    print(f"  {len(POPULAIRES) - len(introuvables)} personnages populaires (personnage mystère possible)")
    if introuvables:
        print(f"  Populaires introuvables : {', '.join(introuvables)}")


if __name__ == "__main__":
    main()
