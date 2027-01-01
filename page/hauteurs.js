// La hauteur propre à un mur : droit, en angle ou en pointe. En pouces, du plancher de son niveau au dessus de la sablière : `g` au bout gauche,
// `d` au bout droit, puis `c` au sommet, à `s` du bout gauche. Le plan enregistre {g}, {g,d}, {g,d,s,c}, ou {t:1} pour un mur qui suit le toit.
(function(racine){
'use strict';
const MIN=12,MAX=480,droit=g=>({g,d:g,s:0,c:0});
// Ce qui est enregistré, remis dans les bornes ; rien quand cela n'a pas de sens.
function lire(h){
  if(h?.t)return{t:1};const v=x=>Number.isFinite(x)?Math.min(MAX,Math.max(MIN,x)):null,g=v(h?.g),d=v(h?.d),c=v(h?.c);
  return g==null?null:d==null?{g}:c==null||!(h.s>0)?{g,d}:{g,d,s:Math.min(4800,h.s),c}}
// Le profil d'un mur de longueur `L` ; rien s'il garde la hauteur du niveau. `toit` : le profil qui suit le toit.
function resoudre(h,L,niveau,toit){
  const p=lire(h);if(!p)return null;if(p.t)return toit?{...toit}:droit(niveau);
  return p.d==null?droit(p.g):p.c==null||p.s>=L-1?{g:p.g,d:p.d,s:0,c:0}:{g:p.g,d:p.d,s:p.s,c:p.c}}
// La hauteur à `s` pouces du bout gauche ; la plus petite et la plus grande entre deux points ; l'aire du mur.
const en=(p,L,s)=>p.s?s<=p.s?p.g+(p.c-p.g)*s/p.s:p.c+(p.d-p.c)*(s-p.s)/(L-p.s):p.g+(p.d-p.g)*s/L;
const bornes=(p,L,a=0,b=L)=>{const v=[en(p,L,a),en(p,L,b),...(p.s>a&&p.s<b?[p.c]:[])];return[Math.min(...v),Math.max(...v)]};
const aire=(p,L)=>p.s?((p.g+p.c)*p.s+(p.c+p.d)*(L-p.s))/2:(p.g+p.d)/2*L,plat=p=>!p.s&&Math.abs(p.g-p.d)<.03;
// Les pentes, en pouces par pied : une seule, ou celle de gauche puis celle de droite.
const pentes=(p,L)=>p.s?[(p.c-p.g)/p.s*12,(p.c-p.d)/(L-p.s)*12]:[(p.d-p.g)/L*12];
// De combien un profil passe sous un autre, puis par-dessus, au plus.
function ecart(p,t,L){const v=[0,L,p.s,t.s].filter((s,i)=>i<2||s).map(s=>en(p,L,s)-en(t,L,s));return[Math.max(0,-Math.min(...v)),Math.max(0,...v)]}
const pareils=(p,t,L)=>Math.max(...ecart(p,t,L))<.05;
// En clair, avec la fonction qui écrit une mesure.
const dire=(p,f)=>plat(p)?`${f(p.g)} de haut`:p.s?`en pointe, de ${f(p.g)} à gauche et ${f(p.d)} à droite, à ${f(p.c)} au sommet`:`en angle, de ${f(p.g)} à gauche à ${f(p.d)} à droite`;
const api={droit,lire,resoudre,en,bornes,aire,plat,pentes,ecart,pareils,dire,MIN,MAX};
if(typeof module!=='undefined')module.exports=api;else racine.Hauteurs=api;
})(typeof window!=='undefined'?window:globalThis);
