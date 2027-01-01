# Charpente en Blood

On dessine un contour au doigt, on entre les cotes en pieds, pouces et fractions, et la page donne la charpente, d'un à trois étages, avec ou sans sous-sol : murs, planchers, escaliers, toit, quantités, liste à commander, fiches de chantier en PDF et vue 3D.

## Voir la page

Il faut Python 3 et Node 18 ou plus récent.

```sh
python3 outils/construire.py     # assemble dist/   (sous Windows : python outils\construire.py)
node outils/servir.mjs           # ouvre http://localhost:8080
```

`dist/` est déjà prêt dans l'archive : la deuxième commande suffit pour un premier essai.

## Changer la page

Modifiez les fichiers de `page/`, relancez `construire.py`, rechargez. Aucun compilateur n'est nécessaire : le moteur compilé (`moteur/charpente.wasm`) est fourni.

Le mode hors réseau (`page/sw.js`) ne s'active qu'en ligne, pour ne pas servir une vieille copie pendant que vous travaillez. Pour l'essayer chez vous, ouvrez <http://localhost:8080/?horsligne>.

## Changer le moteur

Le moteur est écrit en Blood 0.0.28. Ce langage est tout jeune et change sans rétrocompatibilité : gardez exactement cette version. Il lui faut Linux ou WSL2, avec Clang 16 ou plus récent et `lld` (Ubuntu 24.04 convient ; sous Windows, WSL2 est le chemin le plus simple).

```sh
sudo apt install clang lld
curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.28
export PATH="$HOME/.blood/bin:$PATH"

sh outils/compiler.sh moteur     # vérifie et compile moteur/charpente.wasm
cd moteur && blood test          # les essais de géométrie
```

## Essais

```sh
npm install                      # Playwright ; les essais se servent du Chrome installé
node essais/page/tout.mjs        # une vingtaine de parcours dans la page, environ 10 minutes
node essais/moteur/tout.mjs      # le moteur, sans navigateur, environ 2 minutes
```

Deux copies du projet peuvent s'essayer en même temps : `DECALE=100 node essais/page/tout.mjs` décale les ports de l'une.

Les images et les PDF produits vont dans `essais/images/`.

## Dossiers

| Dossier | Contenu |
|---|---|
| `page/` | La page : dessin, cotes, fiches, PDF, Excel, plans enregistrés, envoi par lien, mode hors réseau |
| `moteur/` | Le moteur en Blood et son module compilé ; `MOTEUR.md` décrit ses tableaux |
| `outils/` | Construire, compiler, servir |
| `essais/` | Essais de la page et du moteur |
| `dist/` | La page assemblée |

## Mettre à jour la page publique

La page <https://constructoai.github.io/charpente-en-blood/> est une copie de `dist/`, gardée dans la branche `gh-pages`.

```sh
python3 outils/construire.py
git add -A && git commit -m "Ce qui change"
git push
git subtree push --prefix dist origin gh-pages
```

## Limites

Les quantités et les dessins sont une aide. Ils ne remplacent ni un plan pour construction ni un calcul de structure. La portée des poutrelles vient de la table du fabricant ; les chevrons, les poutres, les colonnes, les chevêtres et la corniche en porte-à-faux portent la mention « section à confirmer ». Semelle, armature et drainage du sous-sol ne sont pas dimensionnés. Les limites d'un escalier se vérifient avec la municipalité.

Logiciel libre, sous licence Apache 2.0 : voir `LICENSE` et `NOTICE`.

Gracieuseté de Constructo AI, constructoai.ca
