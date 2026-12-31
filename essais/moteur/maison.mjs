// Une maison de trois niveaux sur sous-sol, avec trois escaliers : pièces, conflits et six images.
import {M,OPT,ESC,maison,conflits,baiesDe} from "./etages.mjs"; import {rendre} from "./image.mjs"; import {image} from "./moteur.mjs";
const contour=[0,0,432,0,432,312,216,312,216,456,0,456],pig=null,o=OPT({niveaux:3,ss:1,sorte:2,etages:1,s0:0,s1:0,s2:0,hors:24,portee:216});
const E=[...ESC({niv:0,x:300,y:190,sens:1,forme:2,gauche:1,large:36,jour:4}),...ESC({niv:1,x:300,y:190,sens:1,forme:2,gauche:1,large:36,jour:4}),...ESC({niv:3,x:220,y:60,sens:0,forme:1,gauche:1,large:36,avant:6})];
const m0=maison({contour,options:o}),B=[0,1,2,3].flatMap(k=>baiesDe(contour,m0.pignons,o,k)),m=maison({contour,pignons:m0.pignons,baies:B,escaliers:E,options:o});console.log("pièces",m.n,"conflits",conflits(m.P,m.P,4,.04).slice(0,6));
const d=image("maison-");rendre(d+"a.png",{...m,tour:.8});rendre(d+"b.png",{...m,cad:1,niv:0,tour:-1.2,site:-.05,heure:11});rendre(d+"c.png",{...m,cad:1,niv:3,tour:-1,site:-.05,lampe:4});rendre(d+"d.png",{...m,cad:1,niv:1,tour:-1.0,site:-.1,heure:11});rendre(d+"e.png",{...m,av:.6,tour:-.6});rendre(d+"f.png",{...m,av:1,tour:-.6,heure:17});
