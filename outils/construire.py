"""Assemble la page dans dist/ : fichiers de page/, module compilé et sources du moteur.

    python outils/construire.py            avec le moteur de moteur/
    python outils/construire.py autre      avec un autre dossier de moteur
"""
import hashlib
import json
import pathlib
import shutil
import sys

RACINE = pathlib.Path(__file__).resolve().parent.parent
MOTEUR = RACINE / (sys.argv[1] if len(sys.argv) > 1 else "moteur")
PAGE, SORTIE = RACINE / "page", RACINE / "dist"

# Les sources montrées au bas de la page, avec leur description. Un fichier absent du moteur choisi est passé.
SOURCES = [
    ("contour", "Le contour, ses coins et ses pignons"), ("squelette", "Les lignes du toit, à tous les angles"),
    ("murs", "Les murs, les coins et les ouvertures"), ("toit", "Les fermes, les chevrons et les panneaux"),
    ("plancher", "Les poutrelles et le sous-plancher"), ("escalier", "Les escaliers et leurs trémies"),
    ("sous_sol", "Les murs de béton du sous-sol"), ("cloisons", "Les murs intérieurs"),
    ("maison", "La maison dans l'ordre du chantier"), ("metre", "Le relevé des quantités et la liste d'achat"),
    ("enveloppe", "Les surfaces d'enveloppe et de finition"), ("pieces", "Les pièces de bois"), ("soleil", "La position du soleil"),
    ("rendu", "Le lancer de rayons"), ("arbre", "L'arbre qui accélère les rayons"), ("vecteurs", "Les vecteurs"),
    ("exports", "Le lien avec la page"), ("charpente_tests", "Les tests sur maisons tirées au hasard"),
]
FICHIERS = ["index.html", "page.js", "dessin.js", "fiches.js", "pdf.js", "xlsx.js", "projets.js", "partage.js", "formules.js", "formules.json", "affiche.jpg", "manifest.webmanifest"]
DOSSIERS = ["polices", "icones"]

shutil.rmtree(SORTIE, ignore_errors=True)
(SORTIE / "blood").mkdir(parents=True)
sources, total = [], 0
for nom, quoi in SOURCES:
    f = MOTEUR / f"{nom}.blood"
    if not f.exists():
        continue
    texte = f.read_text(encoding="utf-8")
    lignes = texte.count("\n")
    sources.append([nom, quoi, lignes])
    (SORTIE / "blood" / f"{nom}.txt").write_text(texte, encoding="utf-8", newline="\n")
    if nom != "charpente_tests":
        total += lignes
tests = (MOTEUR / "charpente_tests.blood").read_text(encoding="utf-8").count("(seed: u64")
poids = (MOTEUR / "charpente.wasm").stat().st_size
nombre = f"{total:,}".replace(",", "\u202f")
faits = [
    [nombre, "lignes de Blood, sans aucune bibliothèque externe"], [f"{round(poids / 1000)} Ko", "pour le module WebAssembly complet"],
    ["3\u202f000", f"maisons tirées au hasard pour chacun des {tests} tests de géométrie"],
    ["0", "accès au réseau, aux fichiers ou à la page : le module ne fait que calculer"],
]
(SORTIE / "blood" / "index.json").write_text(json.dumps({"faits": faits, "sources": sources}, ensure_ascii=False), encoding="utf-8")
for f in FICHIERS:
    shutil.copy(PAGE / f, SORTIE)
shutil.copy(MOTEUR / "charpente.wasm", SORTIE)
for d in DOSSIERS:
    shutil.copytree(PAGE / d, SORTIE / d)
# Le gardien hors réseau reçoit la liste des fichiers et une version qui change avec leur contenu.
gardes = sorted(f.relative_to(SORTIE).as_posix() for f in SORTIE.rglob("*") if f.is_file() and f.suffix != ".txt" or f.parent.name == "blood")
gardien = (PAGE / "sw.js").read_text(encoding="utf-8")
version = hashlib.sha256(gardien.encode() + b"".join(n.encode() + (SORTIE / n).read_bytes() for n in gardes)).hexdigest()[:12]
liste = json.dumps(["./"] + [n for n in gardes if n != "index.html"], ensure_ascii=False)
(SORTIE / "sw.js").write_text(gardien.replace("__VERSION__", version).replace("['__FICHIERS__']", liste), encoding="utf-8", newline="\n")
(SORTIE / ".nojekyll").touch()  # GitHub Pages sert alors les fichiers tels quels
print(f"dist/ prêt : moteur « {MOTEUR.name} », {total} lignes, {poids} octets")
