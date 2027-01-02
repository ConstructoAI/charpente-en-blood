"""Assemble la page dans dist/ : fichiers de page/ et moteur compilé.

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

FICHIERS = ["index.html", "page.js", "dessin.js", "etirer.js", "ruban.js", "implantation.js", "fermes.js", "plafond.js", "grenier.js", "pentes.js", "visite.js", "normes.js", "conformite.js", "comparer.js", "poutres.js", "charges.js", "hauteurs.js", "sections.js", "calque.js", "modeles.js", "modeles-bungalows.js", "modeles-plain-pied.js", "modeles-cottages.js", "modeles-etages.js", "modeles-logements.js", "modeles-chalets.js", "modeles-garages.js", "modeles-commerces.js", "pieces.js", "garage.js", "toitplat.js", "terrasses.js", "lucarnes.js", "panneaux.js", "coupe.js", "debit.js", "planchers.js", "fiches.js", "pdf.js", "xlsx.js", "dxf.js", "projets.js", "partage.js", "barre.js", "formules.js", "unites.js", "formules.json", "affiche.jpg", "apercu.jpg", "manifest.webmanifest"]
DOSSIERS = ["polices", "icones"]

shutil.rmtree(SORTIE, ignore_errors=True)
SORTIE.mkdir(parents=True)
poids = (MOTEUR / "charpente.wasm").stat().st_size
for f in FICHIERS:
    shutil.copy(PAGE / f, SORTIE)
shutil.copy(MOTEUR / "charpente.wasm", SORTIE)
for d in DOSSIERS:
    shutil.copytree(PAGE / d, SORTIE / d)
# Le gardien hors réseau reçoit la liste des fichiers et une version qui change avec leur contenu. `apercu.jpg` n'y est pas : elle accompagne le lien
# de la page quand on le partage, et la page elle-même ne la montre pas.
gardes = sorted(f.relative_to(SORTIE).as_posix() for f in SORTIE.rglob("*") if f.is_file() and f.suffix != ".txt" and f.name != "apercu.jpg")
gardien = (PAGE / "sw.js").read_text(encoding="utf-8")
version = hashlib.sha256(gardien.encode() + b"".join(n.encode() + (SORTIE / n).read_bytes() for n in gardes)).hexdigest()[:12]
liste = json.dumps(["./"] + [n for n in gardes if n != "index.html"], ensure_ascii=False)
(SORTIE / "sw.js").write_text(gardien.replace("__VERSION__", version).replace("['__FICHIERS__']", liste), encoding="utf-8", newline="\n")
(SORTIE / ".nojekyll").touch()  # GitHub Pages sert alors les fichiers tels quels
print(f"dist/ prêt : moteur « {MOTEUR.name} », {poids} octets")
