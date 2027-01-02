# Charpente : faire tourner et modifier l’outil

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

Il faut le recompiler : [MOTEUR.md](MOTEUR.md) dit avec quoi et comment, puis décrit ses conventions et ses tableaux.

## Essais

```sh
npm install                      # Playwright ; les essais se servent du Chrome installé
node essais/page/tout.mjs        # une soixantaine de parcours dans la page, environ une heure
node essais/page/hasard.mjs 1 50  # cinquante maisons tirées au hasard ; une graine redonne la même
node essais/page/sans-navigateur.mjs  # les plans gardés, le compte et les liens, sans Chrome, en moins d’une minute
node essais/moteur/tout.mjs      # le moteur, sans navigateur, une dizaine de minutes
```

Deux copies du projet peuvent s'essayer en même temps : `DECALE=100 node essais/page/tout.mjs` décale les ports de l'une. Avec `SOBRE=1`, l'image 3D n'occupe qu'un cœur au lieu de tous : plusieurs essais passent alors à la fois sans se ralentir.

Les images et les PDF produits vont dans `essais/images/`.

Un essai peut aussi se passer de navigateur : `essais/page/banc/hors.mjs` ouvre la page entière dans Node, avec ses vrais scripts et le vrai module. C'est le plus rapide pour ce qui se calcule ou s'enregistre ; ce qui se voit ou se touche s'essaie dans Chrome.

## Dossiers

| Dossier | Contenu |
|---|---|
| `page/` | La page : dessin, cotes, fiches, PDF, Excel, DXF, modèles de maisons, plans enregistrés, envoi par lien, mode hors réseau |
| `moteur/` | Le moteur et son module compilé ; `MOTEUR.md` décrit ses tableaux |
| `outils/` | Construire, compiler, servir |
| `essais/` | Essais de la page et du moteur |
| `dist/` | La page assemblée |

## Mettre à jour la page publique

La page <https://constructoai.github.io/charpente-en-blood/> est une copie de `dist/`, gardée dans la branche `gh-pages`.

```sh
python3 outils/construire.py
git add -A && git commit -m "Ce qui change"
git push
git fetch origin gh-pages
git push origin "$(git commit-tree HEAD:dist -p origin/gh-pages -m 'Page à jour'):refs/heads/gh-pages"
```

## Limites

Les quantités et les dessins sont une aide. Ils ne remplacent ni un plan pour construction ni un calcul de structure. La portée des poutrelles vient de la table du fabricant. Les linteaux, les poteaux, les poutres de bois, les chevrons d'un toit d'un seul versant et les semelles de colonne sont comparés aux tableaux du Code ; aucune charge n'est calculée, et ce qui sort des tableaux porte la mention « à confirmer ». Le plan des fermes est une proposition : l'ingénieur du fabricant le décide. Un plafond en pente se dessine sous un toit à deux versants, entre deux bouts d'équerre ; sa pente, ses membrures, ses attaches et la poussée sur les murs sont à confirmer par le fabricant et son ingénieur. Une lucarne se pose par-dessus le toit, sans ouvrir le comble ; son poids et la neige qui s'amasse autour sont à donner au fabricant des fermes, qui les confirme. Les semelles des murs extérieurs d'une maison sur dalle, l'armature du béton et le drainage ne sont pas dimensionnés. À côté d'un sous-sol, la dalle d'un garage est dessinée à la hauteur du plancher. Les limites d'un escalier se vérifient avec la municipalité.

Logiciel libre, sous licence Apache 2.0 : voir `LICENSE` et `NOTICE`.

Gracieuseté de Constructo AI, constructoai.ca
