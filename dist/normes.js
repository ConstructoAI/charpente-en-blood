// Ce que le Code demande et que la page sait vérifier : charges de neige, linteaux, poteaux, poutres, semelles et murs de béton.
// Source : Code national du bâtiment 2020, Division B, partie 9 et annexe C, tel que le Québec l'a adopté. Les mesures sont en pouces.
(function(racine){
'use strict';
const po=m=>m*1000/25.4;
// Par municipalité : charge de neige au sol Ss et charge de pluie Sr, en kPa (tableau C-2), puis Sa(0,2) (tableau C-3). Les noms sont ceux d'aujourd'hui.
const VILLES=new Map('Acton Vale|2.3|0.4|0.254;Alma|3.3|0.4|0.785;Amos|3.2|0.3|0.109;L\'Ancienne-Lorette|3.4|0.6|0.487;Baie-Comeau|4.3|0.4|0.425;Baie-Saint-Paul|3.4|0.6|1.62;Beaconsfield|2.3|0.4|0.602;Bedford|2.1|0.4|0.358;Beloeil|2.4|0.4|0.522;Brome|2.5|0.4|0.236;Brossard|2.4|0.4|0.587;Cacouna|3.2|0.6|0.857;Campbell\'s Bay|2.6|0.4|0.387;Chambly|2.3|0.4|0.55;Coaticook|2.3|0.6|0.193;Contrecoeur|2.8|0.4|0.473;Cowansville|2.3|0.4|0.273;Deux-Montagnes|2.4|0.4|0.596;Dolbeau-Mistassini|3.5|0.3|0.484;Dorval|2.4|0.4|0.6;Drummondville|2.5|0.4|0.273;Farnham|2.5|0.4|0.369;Fort-Coulonge|2.5|0.4|0.391;Gaspé|4.3|0.6|0.128;Gatineau|2.5|0.4|0.442;Gatineau (Aylmer)|2.5|0.4|0.415;Gatineau (Buckingham)|2.6|0.4|0.491;Gatineau (Hull)|2.4|0.4|0.432;Gatineau (Masson)|2.4|0.4|0.498;Gracefield|2.6|0.4|0.426;Granby|2.3|0.4|0.275;Harrington Harbour|4.9|0.6|0.072;Havre-Saint-Pierre|4.1|0.6|0.231;Hemmingford|2.4|0.4|0.546;Inukjuak|4.1|0.2|0.065;Joliette|3.1|0.4|0.457;Kuujjuaq|4.8|0.2|0.074;Kuujjuarapik|4.2|0.3|0.056;La Malbaie|3.1|0.6|1.73;La Pocatière|3.2|0.6|1.51;La Tuque|3.4|0.4|0.196;Lac-Mégantic|3.2|0.6|0.193;Lachute|2.4|0.4|0.518;Laval|2.6|0.4|0.595;Léry|2.3|0.4|0.603;Lévis|3.3|0.6|0.493;Lévis (Saint-Nicolas)|3.5|0.6|0.466;Longueuil (Saint-Hubert)|2.5|0.4|0.581;Louiseville|2.9|0.4|0.366;Magog|2.3|0.4|0.196;Malartic|3.3|0.3|0.135;Maniwaki|2.4|0.4|0.43;Matane|3.7|0.4|0.455;Mont-Joli|4.1|0.4|0.427;Mont-Laurier|2.6|0.4|0.419;Mont-Tremblant|2.8|0.4|0.428;Montmagny|2.9|0.6|0.601;Montréal|2.6|0.4|0.595;Montréal (Montréal-Nord)|2.6|0.4|0.593;Montréal (Outremont)|2.8|0.4|0.597;Montréal (Pierrefonds)|2.4|0.4|0.599;Montréal (Saint-Laurent)|2.5|0.4|0.598;Montréal (Verdun)|2.5|0.4|0.596;Montréal-Est|2.7|0.4|0.586;Nicolet (Gentilly)|2.8|0.4|0.364;Percé|3.8|0.6|0.114;Pincourt|2.3|0.4|0.602;Plessisville|2.8|0.6|0.25;Port-Cartier|4.1|0.4|0.323;Puvirnituq|4.5|0.2|0.108;Québec|3.6|0.6|0.493;Québec (Beauport)|3.4|0.6|0.509;Québec (Loretteville)|3.7|0.6|0.502;Québec (Sainte-Foy)|3.7|0.6|0.488;Québec (Sillery)|3.1|0.6|0.486;Richmond|2.4|0.6|0.208;Rimouski|3.8|0.4|0.408;Rivière-du-Loup|3.5|0.6|1.16;Roberval|3.5|0.3|0.688;Rosemère|2.6|0.4|0.591;Rouyn-Noranda|3.1|0.3|0.134;Rouyn-Noranda (Noranda)|3.2|0.3|0.132;Saguenay|2.7|0.4|0.791;Saguenay (Bagotville)|2.7|0.4|0.801;Saguenay (Jonquière)|3.1|0.4|0.798;Saguenay (Kénogami)|3.1|0.4|0.799;Saint-Eustache|2.4|0.4|0.593;Saint-Félicien|3.5|0.3|0.488;Saint-Hubert-de-Rivière-du-Loup|4.4|0.6|0.468;Saint-Hyacinthe|2.3|0.4|0.369;Saint-Jean-sur-Richelieu|2.2|0.4|0.522;Saint-Jean-sur-Richelieu (Iberville)|2.2|0.4|0.52;Saint-Jérôme|2.7|0.4|0.539;Saint-Lambert|2.5|0.4|0.59;Saint-Lazare, Hudson|2.3|0.4|0.597;Sainte-Agathe-des-Monts|3.4|0.4|0.431;Sainte-Anne-de-Bellevue|2.3|0.4|0.602;Salaberry-de-Valleyfield|2.3|0.4|0.602;Schefferville|4.5|0.3|0.059;Senneterre|3.3|0.3|0.114;Sept-Îles|4.1|0.4|0.295;Shawinigan|3.1|0.4|0.306;Shawville|2.8|0.4|0.386;Sherbrooke|2.2|0.6|0.187;Sherbrooke (Lennoxville)|2.1|0.6|0.187;Sorel-Tracy|2.8|0.4|0.406;Stanstead|2|0.4|0.199;Sutton|2.4|0.4|0.243;Tadoussac|3.7|0.4|0.694;Témiscaming|2.5|0.4|0.82;Terrebonne|2.6|0.4|0.584;Thetford Mines|3.5|0.6|0.207;Thurso|2.4|0.4|0.492;Trois-Rivières|2.8|0.4|0.366;Val-d\'Or|3.4|0.3|0.135;Val-des-Sources|2.8|0.6|0.2;Varennes|2.6|0.4|0.571;Verchères|2.7|0.4|0.537;Victoriaville|2.6|0.6|0.233;Ville-Marie|2.3|0.4|0.262;Wakefield|2.4|0.4|0.409;Waterloo|2.5|0.4|0.232;Windsor|2.3|0.4|0.194'.split(';').map(l=>{const[nom,a,b,c]=l.split('|');return[nom,{nom,Ss:+a,Sr:+b,Sa:+c}]}));
// Une municipalité absente du tableau : ses charges se saisissent, en kPa, et prennent place avec les autres sous la clé `AUTRE`. Tant qu'il en manque une, rien.
const AUTRE='*',saisir=n=>{if(n?.Ss!=null&&n.Sr!=null)VILLES.set(AUTRE,{nom:n.nom||'',Ss:n.Ss,Sr:n.Sr,Sa:null,saisie:true});else VILLES.delete(AUTRE)};
// La charge de neige spécifiée d'un toit de plus de 4,3 m de large (9.4.2.2.), en kPa. Sans municipalité, la colonne la plus sévère du Code.
const neige=ville=>{const v=VILLES.get(ville);return v?Math.max(1,.55*v.Ss+v.Sr):3};
const COLONNES=[1,1.5,2,2.5,3],colonne=S=>COLONNES.findIndex(c=>S<=c+1e-9);

// Portée libre de deux 2 × 10 d'épinette-pin-sapin no 1 ou 2 (tableau 9.23.12.3.-C), en mètres : par étage porté en plus du toit, et selon la neige.
const DEHORS=[[2.88,2.47,2.2,2.01,1.84],[2.22,2.04,1.89,1.73,1.59],[1.99,1.87,1.72,1.6,1.5],[1.86,1.73,1.62,1.53,1.45]],BOUT=[6.37,5.76,5.34,4.96,4.67],DEDANS=[2.88,1.45,1.27,1.17];
// `etages` : les planchers portés. `toit` : un mur intérieur qui reçoit le toit, et non un simple comble. `bout` : un mur de pignon qui ne porte ni solives ni fermes. `seul` : les solives vont d'un mur à l'autre sans appui (note 3).
// Rend la plus grande ouverture, en pouces ; 0 quand le tableau ne s'applique pas (solives de plus de 4,9 m, fermes de plus de 9,8 m, neige de plus de 3 kPa).
function linteau({S=3,etages=0,dedans=false,toit=false,bout=false,solives=0,fermes=0,seul=false}){
  const c=colonne(S),n=Math.min(3,etages);if((!dedans||toit)&&c<0||n&&solives>po(4.9)||(!dedans||toit)&&!bout&&fermes>po(9.8))return 0;
  const m=dedans?toit&&!n?2.01:DEDANS[n]:bout&&!n?BOUT[c]:DEHORS[n][c];return po(m*(seul&&n?[1,.85,.8,.75][n]:1))}

// Entraxe permis des poteaux, en pouces (tableau 9.23.10.1.) ; 0 quand cette grosseur ne convient pas. `e` : 4 ou 6. `toit` : un mur intérieur qui reçoit aussi
// le toit, comme sous les chevrons d'un seul versant ; sous des fermes, il ne porte que les planchers et un comble inaccessible.
function poteaux({e,etages=0,dedans=false,toit=false}){
  if(dedans&&toit)return e===6?[24,16,16,12][Math.min(3,etages)]:[24,16,12,0][Math.min(3,etages)];
  if(dedans)return etages<2?24:etages===2?16:e===6?12:0;
  return e===6?[24,24,16,12][Math.min(3,etages)]:[24,16,12,0][Math.min(3,etages)]}

// Hauteur permise des poteaux sans appui, en pouces (même tableau) ; au-delà, leur section et leur entraxe se calculent.
const hautPoteaux=({e,etages=0,dedans=false})=>po(dedans?e===6?4.2:3.6:e===6&&etages===2?3.6:3);
// Ce qu'il faut de bois sous le bout d'une solive de plancher, en pouces (9.23.9.1.).
const appuiSolive=po(.038);
// Ce que le Québec demande d'isolant à un mur hors sol de logement (9.36.2.6., tableau -A), jusqu'à 6000 degrés-jours, et ce que donnent des nattes de
// 3 1/2 po (tableau A-9.36.2.4. 1)-D) : en RSI, puis en R. Les bâtiments chauffés en saison, les garages de remisage et les remises en sont exempts (9.36.1.3. 4)).
const ISOLANT={exige:[4.31,24.5],nattes:[12,14]};
// Une volée d'escalier monte de 3,7 m au plus (9.8.3.3.).
const VOLEE=po(3.7);

// Terre qu'un mur de béton non armé peut retenir au-dessus de la dalle (tableau 9.15.4.2.-A), pour du béton de 20 et de 15 MPa.
function beton({haut,ep,hors}){
  const retenue=haut-4-hors,h=haut<=po(2.5)?0:haut<=po(2.75)?1:2,T=ep<10?{20:[2.3,2.3,2.2],15:[2.15,2.15,2.1]}:{20:[2.3,2.6,2.85],15:[2.3,2.6,2.5]};
  return{retenue,max20:po(T[20][h]),max15:po(T[15][h])}}

// Boulons d'ancrage de 1/2 po de la lisse d'assise (9.23.6.1.) : entraxe permis, en pouces, et nombre pour des murs de ces longueurs.
const ancrage=etages=>etages>1?po(1.7):po(2.4),boulons=(longs,etages)=>longs.reduce((s,l)=>s+(l>.5?Math.max(2,Math.ceil((l-24)/ancrage(etages)-1e-6)+1):0),0);

// Portée libre, en mètres, d'une poutre de trois, quatre ou cinq 2 × 8, puis 2 × 10, puis 2 × 12 d'épinette-pin-sapin no 1 ou 2, sous un, deux ou trois
// planchers (tableaux 9.23.4.2.-H, -I et -J). Une rangée par longueur de solives supportée, de 2,4 à 6 m.
const POUTRES=[
  '3.07 3.38 3.64 3.92 4.32 4.65 4.57 5.25 5.59/2.85 3.14 3.38 3.52 4.01 4.32 4.09 4.72 5.25/2.63 2.95 3.18 3.22 3.71 4.06 3.73 4.31 4.82/2.44 2.80 3.02 2.98 3.44 3.84 3.46 3.99 4.46/2.28 2.63 2.89 2.79 3.22 3.60 3.23 3.73 4.17/2.15 2.48 2.77 2.63 3.03 3.39 3.05 3.52 3.93/2.04 2.35 2.63 2.49 2.88 3.22 2.89 3.34 3.73',
  '2.41 2.79 3.03 2.95 3.41 3.81 3.42 3.95 4.42/2.16 2.49 2.79 2.64 3.05 3.41 3.06 3.53 3.95/1.97 2.27 2.54 2.41 2.78 3.11 2.79 3.23 3.61/1.82 2.11 2.35 2.23 2.57 2.88 2.59 2.99 3.34/1.71 1.97 2.20 2.09 2.41 2.69 2.42 2.79 3.12/1.61 1.86 2.08 1.97 2.27 2.54 2.28 2.63 2.95/1.53 1.76 1.97 1.86 2.15 2.41 2.11 2.50 2.79',
  '2.01 2.32 2.60 2.46 2.84 3.17 2.85 3.29 3.68/1.80 2.08 2.32 2.20 2.54 2.84 2.55 2.95 3.29/1.64 1.90 2.12 2.01 2.32 2.59 2.33 2.69 3.01/1.52 1.75 1.96 1.85 2.15 2.40 2.10 2.49 2.78/1.40 1.64 1.84 1.68 2.01 2.24 1.91 2.33 2.60/1.28 1.55 1.73 1.54 1.89 2.12 1.76 2.16 2.46/1.19 1.47 1.64 1.44 1.76 2.01 1.64 2.00 2.33',
].map(t=>t.split('/').map(r=>r.split(' ').map(Number))),HAUTEURS=[7.25,9.25,11.25];
// `solives` : la longueur supportée, soit la moitié de la somme des portées de part et d'autre de la poutre (note 3). `planchers` : ceux qu'elle porte ; le toit
// n'entre pas dans ces tableaux. Rend la distance libre permise d'un appui à l'autre, en pouces ; 0 hors des tableaux ; null pour du bois composite, que son
// fabricant dimensionne. Entre deux rangées, on interpole (note 4).
function poutre({plis,hauteur,solives,planchers,composite=false}){
  const h=HAUTEURS.findIndex(v=>Math.abs(v-hauteur)<.02);if(composite||h<0)return null;
  const t=POUTRES[planchers-1],m=Math.max(0,(solives/po(1)-2.4)/.6);if(!t||plis<3||plis>5||!(m<=6.0001))return 0;
  const c=h*3+plis-3,i=Math.min(5,Math.floor(m)),f=Math.min(1,m-i);return po(t[i][c]+(t[i+1][c]-t[i][c])*f)}
// La longueur d'appui de chaque bout, en pouces : 89 mm (9.23.8.1.), ou plus selon la note 6 des mêmes tableaux.
function appuiPoutre({plis,solives,planchers}){const long=solives/po(1);return po([0,plis===3&&long>4.2?.114:.089,plis===3||long>3?.114:.089,plis===3&&long>4.2?.152:.114][Math.max(1,Math.min(3,planchers))])}

// Aire minimale de la semelle d'un poteau, en mètres carrés : pour des poteaux aux 3 m, d'axe en axe (tableau 9.15.3.4.), puis en proportion de l'écart
// (9.15.3.7.). 0 si elle se calcule : plus de trois planchers, ou des solives de plus de 4,9 m (9.15.3.3.). Au double si la nappe d'eau est toute proche (9.15.3.4. 3)).
function semelle({planchers,ecart,solives=0}){const a=[0,.4,.75,1][planchers];return!a||solives>po(4.9)?0:a*ecart/po(3)}
// Vrai si un poteau est dans les limites de la section 9.17 : deux planchers de bois au plus, des solives de 5 m au plus (9.17.1.1. 1)) ; il n'y est pas s'il porte
// aussi le toit. Autrement, il se calcule.
const poteau=({planchers,solives,toit=false})=>!toit&&planchers<=2&&solives<=po(5)+1e-6;

// Largeur et épaisseur minimales d'une semelle filante sur un sol ordinaire, au pouce (9.15.3.4. et 9.15.3.8.) ; rien au-delà de trois planchers.
// `dedans` : sous un mur porteur intérieur ; `ep` : l'épaisseur de ce qu'elle porte. Des solives de plus de 4,9 m l'élargissent en proportion.
const FILANTES=[[0,250,350,450],[0,200,350,500]];
function filante({planchers,solives=0,dedans=false,ep=8}){const w=FILANTES[dedans?1:0][planchers];if(!w)return null;const l=Math.ceil(w/25.4*Math.max(1,solives/po(4.9))-.01);return{l,ep:Math.max(4,Math.ceil((l-ep)/2-.01))}}
// Portée d'un chevron de toit 2 × `c` d'épinette-pin-sapin no 1 ou 2, en pouces, mesurée à l'horizontale entre ses appuis (tableaux 9.23.4.2.-F et -G), selon la
// neige et l'entraxe ; 0 au-delà de 3 kPa.
const CHEVRON={4:{12:[3.11,2.72,2.47,2.29,2.16],16:[2.83,2.47,2.24,2.08,1.96],24:[2.47,2.16,1.96,1.82,1.71]},6:{12:[4.9,4.28,3.89,3.61,3.4],16:[4.45,3.89,3.53,3.28,3.08],24:[3.89,3.4,3.08,2.86,2.66]},
  8:{12:[6.44,5.62,5.11,4.74,4.46],16:[5.85,5.11,4.64,4.31,3.96],24:[5.11,4.41,3.89,3.52,3.23]},10:{12:[8.22,7.18,6.52,6.06,5.59],16:[7.47,6.52,5.82,5.27,4.84],24:[6.38,5.39,4.75,4.3,3.96]}};
const chevron=({S=3,entraxe=24,c:large=10}={})=>{const c=colonne(S);return c<0?0:po(CHEVRON[large][entraxe][c])};
// Portée libre de deux 2 × `c` au-dessus d'une fenêtre qui ne porte qu'un toit (tableau 9.23.12.3.-C), en pouces. `bout` : au pied d'un pignon, qui ne reçoit que
// 0,6 m de toit ; sinon, des chevrons d'au plus 4,9 m s'y appuient. 0 au-delà de 3 kPa.
const LINTEAUX={4:['2.55 2.23 2.02 1.88 1.77','1.27 1.11 1.01 .93 .87'],6:['4.01 3.50 3.18 2.96 2.78','1.93 1.66 1.48 1.35 1.25'],8:['5.27 4.61 4.18 3.88 3.66','2.35 2.02 1.80 1.64 1.52'],10:['6.37 5.76 5.34 4.96 4.67','2.88 2.47 2.20 2.01 1.84'],12:['7.38 6.67 6.21 5.87 5.61','3.34 2.87 2.56 2.33 2.09']};
const linteauToit=({S=3,c=10,bout=false}={})=>{const i=colonne(S);return i<0?0:po(+LINTEAUX[c][bout?0:1].split(' ')[i])};
// Des chevrons opposés aux 16 po sans appui au faîte : le nombre de clous de 3 po (76 mm, tige de 3,66 mm) qui attachent l'entrait à chacun (tableau 9.23.14.8.). Par
// pente, de 1:3 à 1:1, pour des toits de 4 et de 6 m de large, puis sous 1, 1,5 et 2 kPa de neige. 0 quand le tableau ne s'applique pas ; une pente plus faible que 1:3
// demande un appui au faîte.
const ENTRAITS=[[1/3,4,5,7,6,8,10],[1/2.4,3,4,5,5,6,8],[1/2,3,4,5,4,5,7],[1/1.71,3,3,4,4,5,6],[1/1.5,2,3,4,3,4,5],[1/1.33,2,3,3,3,4,5],[1/1.2,2,2,3,3,3,4],[1,2,2,3,2,3,4]];
const clousEntrait=({S=3,pente,large})=>{const r=ENTRAITS.filter(l=>l[0]<=pente+.002).at(-1),i=colonne(S),j=large<=po(4)?0:large<=po(6)?3:-1;return r&&i>=0&&i<3&&j>=0?r[1+i+j]:0};
// Portée des solives d'une terrasse, en mètres, d'épinette-pin-sapin no 1 ou 2. Une plate-forme extérieure porte 1,9 kPa, ou la neige du toit si elle est plus grande
// (9.4.2.3. 1)) : on prend donc la plus petite de la portée d'un plancher à entretoises (tableau 9.23.4.2.-A) et de celle d'un toit sous cette neige (tableaux
// 9.23.4.2.-D et -E). Par hauteur de solive : les entraxes de 300, 400 et 600 mm, puis les mêmes pour 1, 1,5, 2, 2,5 et 3 kPa.
const TERRASSE={5.5:['3.14 2.85 2.49','3.89 3.53 3.08','3.40 3.08 2.69','3.08 2.80 2.45','2.86 2.60 2.27','2.69 2.45 2.14'],7.25:['3.81 3.58 3.27','5.11 4.64 4.05','4.46 4.05 3.54','4.05 3.68 3.22','3.76 3.42 2.99','3.54 3.22 2.81'],
  9.25:['4.44 4.17 3.92','6.52 5.93 5.18','5.70 5.18 4.52','5.18 4.70 4.11','4.81 4.37 3.82','4.52 4.11 3.59'],11.25:['5.01 4.71 4.42','7.94 7.21 6.30','6.94 6.30 5.50','6.30 5.73 5.00','5.85 5.31 4.64','5.50 5.00 4.37']};
// En pouces ; 0 au-delà de 3 kPa, où le Code ne donne plus rien.
const solive=({S=3,h,entraxe})=>{const c=colonne(S),i=[12,16,24].indexOf(entraxe),t=TERRASSE[h];return c<0||i<0||!t?0:po(Math.min(...[t[0],t[c+1]].map(l=>+l.split(' ')[i])))};
// Les localités où le contreventement demande plus que le revêtement d'usage (9.23.13.).
const seisme=ville=>(VILLES.get(ville)?.Sa??0)>.7;

const api={VILLES,AUTRE,saisir,neige,linteau,poteaux,hautPoteaux,appuiSolive,ISOLANT,VOLEE,beton,ancrage,boulons,poutre,appuiPoutre,semelle,filante,poteau,chevron,linteauToit,clousEntrait,solive,seisme,po};
if(typeof module!=='undefined')module.exports=api;else racine.Normes=api;
})(typeof window!=='undefined'?window:globalThis);
