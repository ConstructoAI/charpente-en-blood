// Ce que le Code demande et que la page sait vérifier : charges de neige, linteaux, poteaux et murs de béton.
// Source : Code national du bâtiment 2020, Division B, partie 9 et annexe C, tel que le Québec l'a adopté. Les mesures sont en pouces.
(function(racine){
'use strict';
const po=m=>m*1000/25.4;
// Par municipalité : charge de neige au sol Ss et charge de pluie Sr, en kPa (tableau C-2), puis Sa(0,2) (tableau C-3). Les noms sont ceux d'aujourd'hui.
const VILLES=new Map('Acton Vale|2.3|0.4|0.254;Alma|3.3|0.4|0.785;Amos|3.2|0.3|0.109;L\'Ancienne-Lorette|3.4|0.6|0.487;Baie-Comeau|4.3|0.4|0.425;Baie-Saint-Paul|3.4|0.6|1.62;Beaconsfield|2.3|0.4|0.602;Bedford|2.1|0.4|0.358;Beloeil|2.4|0.4|0.522;Brome|2.5|0.4|0.236;Brossard|2.4|0.4|0.587;Cacouna|3.2|0.6|0.857;Campbell\'s Bay|2.6|0.4|0.387;Chambly|2.3|0.4|0.55;Coaticook|2.3|0.6|0.193;Contrecoeur|2.8|0.4|0.473;Cowansville|2.3|0.4|0.273;Deux-Montagnes|2.4|0.4|0.596;Dolbeau-Mistassini|3.5|0.3|0.484;Dorval|2.4|0.4|0.6;Drummondville|2.5|0.4|0.273;Farnham|2.5|0.4|0.369;Fort-Coulonge|2.5|0.4|0.391;Gaspé|4.3|0.6|0.128;Gatineau|2.5|0.4|0.442;Gatineau (Aylmer)|2.5|0.4|0.415;Gatineau (Buckingham)|2.6|0.4|0.491;Gatineau (Hull)|2.4|0.4|0.432;Gatineau (Masson)|2.4|0.4|0.498;Gracefield|2.6|0.4|0.426;Granby|2.3|0.4|0.275;Harrington Harbour|4.9|0.6|0.072;Havre-Saint-Pierre|4.1|0.6|0.231;Hemmingford|2.4|0.4|0.546;Inukjuak|4.1|0.2|0.065;Joliette|3.1|0.4|0.457;Kuujjuaq|4.8|0.2|0.074;Kuujjuarapik|4.2|0.3|0.056;La Malbaie|3.1|0.6|1.73;La Pocatière|3.2|0.6|1.51;La Tuque|3.4|0.4|0.196;Lac-Mégantic|3.2|0.6|0.193;Lachute|2.4|0.4|0.518;Laval|2.6|0.4|0.595;Léry|2.3|0.4|0.603;Lévis|3.3|0.6|0.493;Lévis (Saint-Nicolas)|3.5|0.6|0.466;Longueuil (Saint-Hubert)|2.5|0.4|0.581;Louiseville|2.9|0.4|0.366;Magog|2.3|0.4|0.196;Malartic|3.3|0.3|0.135;Maniwaki|2.4|0.4|0.43;Matane|3.7|0.4|0.455;Mont-Joli|4.1|0.4|0.427;Mont-Laurier|2.6|0.4|0.419;Mont-Tremblant|2.8|0.4|0.428;Montmagny|2.9|0.6|0.601;Montréal|2.6|0.4|0.595;Montréal (Montréal-Nord)|2.6|0.4|0.593;Montréal (Outremont)|2.8|0.4|0.597;Montréal (Pierrefonds)|2.4|0.4|0.599;Montréal (Saint-Laurent)|2.5|0.4|0.598;Montréal (Verdun)|2.5|0.4|0.596;Montréal-Est|2.7|0.4|0.586;Nicolet (Gentilly)|2.8|0.4|0.364;Percé|3.8|0.6|0.114;Pincourt|2.3|0.4|0.602;Plessisville|2.8|0.6|0.25;Port-Cartier|4.1|0.4|0.323;Puvirnituq|4.5|0.2|0.108;Québec|3.6|0.6|0.493;Québec (Beauport)|3.4|0.6|0.509;Québec (Loretteville)|3.7|0.6|0.502;Québec (Sainte-Foy)|3.7|0.6|0.488;Québec (Sillery)|3.1|0.6|0.486;Richmond|2.4|0.6|0.208;Rimouski|3.8|0.4|0.408;Rivière-du-Loup|3.5|0.6|1.16;Roberval|3.5|0.3|0.688;Rosemère|2.6|0.4|0.591;Rouyn-Noranda|3.1|0.3|0.134;Rouyn-Noranda (Noranda)|3.2|0.3|0.132;Saguenay|2.7|0.4|0.791;Saguenay (Bagotville)|2.7|0.4|0.801;Saguenay (Jonquière)|3.1|0.4|0.798;Saguenay (Kénogami)|3.1|0.4|0.799;Saint-Eustache|2.4|0.4|0.593;Saint-Félicien|3.5|0.3|0.488;Saint-Hubert-de-Rivière-du-Loup|4.4|0.6|0.468;Saint-Hyacinthe|2.3|0.4|0.369;Saint-Jean-sur-Richelieu|2.2|0.4|0.522;Saint-Jean-sur-Richelieu (Iberville)|2.2|0.4|0.52;Saint-Jérôme|2.7|0.4|0.539;Saint-Lambert|2.5|0.4|0.59;Saint-Lazare, Hudson|2.3|0.4|0.597;Sainte-Agathe-des-Monts|3.4|0.4|0.431;Sainte-Anne-de-Bellevue|2.3|0.4|0.602;Salaberry-de-Valleyfield|2.3|0.4|0.602;Schefferville|4.5|0.3|0.059;Senneterre|3.3|0.3|0.114;Sept-Îles|4.1|0.4|0.295;Shawinigan|3.1|0.4|0.306;Shawville|2.8|0.4|0.386;Sherbrooke|2.2|0.6|0.187;Sherbrooke (Lennoxville)|2.1|0.6|0.187;Sorel-Tracy|2.8|0.4|0.406;Stanstead|2|0.4|0.199;Sutton|2.4|0.4|0.243;Tadoussac|3.7|0.4|0.694;Témiscaming|2.5|0.4|0.82;Terrebonne|2.6|0.4|0.584;Thetford Mines|3.5|0.6|0.207;Thurso|2.4|0.4|0.492;Trois-Rivières|2.8|0.4|0.366;Val-d\'Or|3.4|0.3|0.135;Val-des-Sources|2.8|0.6|0.2;Varennes|2.6|0.4|0.571;Verchères|2.7|0.4|0.537;Victoriaville|2.6|0.6|0.233;Ville-Marie|2.3|0.4|0.262;Wakefield|2.4|0.4|0.409;Waterloo|2.5|0.4|0.232;Windsor|2.3|0.4|0.194'.split(';').map(l=>{const[nom,a,b,c]=l.split('|');return[nom,{nom,Ss:+a,Sr:+b,Sa:+c}]}));
// La charge de neige spécifiée d'un toit de plus de 4,3 m de large (9.4.2.2.), en kPa. Sans municipalité, la colonne la plus sévère du Code.
const neige=ville=>{const v=VILLES.get(ville);return v?Math.max(1,.55*v.Ss+v.Sr):3};
const COLONNES=[1,1.5,2,2.5,3],colonne=S=>COLONNES.findIndex(c=>S<=c+1e-9);

// Portée libre de deux 2 × 10 d'épinette-pin-sapin no 1 ou 2 (tableau 9.23.12.3.-C), en mètres : par étage porté en plus du toit, et selon la neige.
const DEHORS=[[2.88,2.47,2.2,2.01,1.84],[2.22,2.04,1.89,1.73,1.59],[1.99,1.87,1.72,1.6,1.5],[1.86,1.73,1.62,1.53,1.45]],BOUT=[6.37,5.76,5.34,4.96,4.67],DEDANS=[2.88,1.45,1.27,1.17];
// `etages` : les planchers portés. `bout` : un mur de pignon qui ne porte ni solives ni fermes. `seul` : les solives vont d'un mur à l'autre sans appui (note 3).
// Rend la plus grande ouverture, en pouces ; 0 quand le tableau ne s'applique pas (solives de plus de 4,9 m, fermes de plus de 9,8 m, neige de plus de 3 kPa).
function linteau({S=3,etages=0,dedans=false,bout=false,solives=0,fermes=0,seul=false}){
  const c=colonne(S),n=Math.min(3,etages);if(!dedans&&c<0||n&&solives>po(4.9)||!dedans&&!bout&&fermes>po(9.8))return 0;
  const m=dedans?DEDANS[n]:bout&&!n?BOUT[c]:DEHORS[n][c];return po(m*(seul&&n?[1,.85,.8,.75][n]:1))}

// Entraxe permis des poteaux, en pouces (tableau 9.23.10.1.) ; 0 quand cette grosseur ne convient pas. `e` : 4 ou 6.
function poteaux({e,etages=0,dedans=false}){
  if(dedans)return etages<2?24:etages===2?16:e===6?12:0;
  return e===6?[24,24,16,12][Math.min(3,etages)]:[24,16,12,0][Math.min(3,etages)]}

// Hauteur permise des poteaux sans appui, en pouces (même tableau) ; au-delà, leur section et leur entraxe se calculent.
const hautPoteaux=({e,etages=0,dedans=false})=>po(dedans?e===6?4.2:3.6:etages===2?3.6:3);
// Une volée d'escalier monte de 3,7 m au plus (9.8.3.3.).
const VOLEE=po(3.7);

// Terre qu'un mur de béton non armé peut retenir au-dessus de la dalle (tableau 9.15.4.2.-A), pour du béton de 20 et de 15 MPa.
function beton({haut,ep,hors}){
  const retenue=haut-4-hors,h=haut<=po(2.5)?0:haut<=po(2.75)?1:2,T=ep<10?{20:[2.3,2.3,2.2],15:[2.15,2.15,2.1]}:{20:[2.3,2.6,2.85],15:[2.3,2.6,2.5]};
  return{retenue,max20:po(T[20][h]),max15:po(T[15][h])}}

// Boulons d'ancrage de 1/2 po de la lisse d'assise (9.23.6.1.) : entraxe permis, en pouces, et nombre pour des murs de ces longueurs.
const ancrage=etages=>etages>1?po(1.7):po(2.4),boulons=(longs,etages)=>longs.reduce((s,l)=>s+(l>.5?Math.max(2,Math.ceil((l-24)/ancrage(etages)-1e-6)+1):0),0);
// Les localités où le contreventement demande plus que le revêtement d'usage (9.23.13.).
const seisme=ville=>(VILLES.get(ville)?.Sa??0)>.7;

const api={VILLES,neige,linteau,poteaux,hautPoteaux,VOLEE,beton,ancrage,boulons,seisme,po};
if(typeof module!=='undefined')module.exports=api;else racine.Normes=api;
})(typeof window!=='undefined'?window:globalThis);
