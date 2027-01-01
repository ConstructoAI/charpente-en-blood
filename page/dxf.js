// Le plan en DXF, pour le fabricant de fermes, l'architecte ou l'arpenteur : des lignes et des textes, en pouces, un calque par niveau et par
// sujet. Le format est celui d'AutoCAD R12, le plus simple, que tous les logiciels de dessin savent lire.
(function(racine){
'use strict';
// Le format ne connaît que l'alphabet de Windows : les lettres accentuées y sont, les signes de typographie se remplacent.
const SIGNES={'’':"'",'‘':"'",'“':'"','”':'"','œ':'oe','Œ':'OE','–':'-','—':'-','−':'-','…':'...','\u202f':' ','\u00a0':' '},net=t=>String(t).replace(/[’‘“”œŒ–—−…\u202f\u00a0]/g,c=>SIGNES[c]).replace(/[\r\n\t]+/g,' ').replace(/[^\x20-\xff]/g,'?');
// Un nom de calque : capitales, chiffres et traits d'union, sans accent, 31 signes au plus.
const calque=t=>net(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,31)||'0';
const nb=v=>{const r=Math.round(v*1e4)/1e4;return Number.isInteger(r)?r+'.0':String(r)};
// `E` : des lignes { c: calque, l: [[x, y], …], ferme, tirets } et des textes { c, t: texte, p: [x, y], h: hauteur, a: 'g' | 'c' | 'd', r: degrés }.
// `couleurs` : la couleur d'un calque, par la fin de son nom. Rend les octets du fichier.
function ecrire(E,couleurs={}){
 const L=[],dire=(...p)=>{for(let i=0;i<p.length;i+=2)L.push(String(p[i]).padStart(3),p[i+1])},calques=[...new Set(E.map(e=>calque(e.c)))],couleur=c=>Object.entries(couleurs).find(([f])=>c.endsWith(f))?.[1]??7;
 const X=E.flatMap(e=>e.l?e.l:[e.p]),bord=(f,k)=>X.length?f(...X.map(p=>p[k])):0;
 dire(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',9,'$DWGCODEPAGE',3,'ANSI_1252',9,'$INSBASE',10,'0.0',20,'0.0',30,'0.0',9,'$EXTMIN',10,nb(bord(Math.min,0)),20,nb(bord(Math.min,1)),30,'0.0',9,'$EXTMAX',10,nb(bord(Math.max,0)),20,nb(bord(Math.max,1)),30,'0.0',
  9,'$LUNITS',70,4,9,'$LUPREC',70,4,9,'$LTSCALE',40,'12.0',0,'ENDSEC');
 dire(0,'SECTION',2,'TABLES',0,'TABLE',2,'LTYPE',70,2,0,'LTYPE',2,'CONTINUOUS',70,0,3,'Trait plein',72,65,73,0,40,'0.0',0,'LTYPE',2,'TIRETS',70,0,3,'Tirets __ __ __',72,65,73,2,40,'0.75',49,'0.5',49,'-0.25',0,'ENDTAB',
  0,'TABLE',2,'LAYER',70,calques.length+1,0,'LAYER',2,'0',70,0,62,7,6,'CONTINUOUS',...calques.filter(c=>c!=='0').flatMap(c=>[0,'LAYER',2,c,70,0,62,couleur(c),6,'CONTINUOUS']),0,'ENDTAB',
  0,'TABLE',2,'STYLE',70,1,0,'STYLE',2,'STANDARD',70,0,40,'0.0',41,'1.0',50,'0.0',71,0,42,'9.0',3,'arial.ttf',4,'',0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES');
 for(const e of E){const c=calque(e.c);
  if(e.l){const n=e.l.length;for(let i=0;i<(e.ferme?n:n-1);i++){const a=e.l[i],b=e.l[(i+1)%n];if(![...a,...b].every(Number.isFinite)||Math.hypot(a[0]-b[0],a[1]-b[1])<.01)continue;dire(0,'LINE',8,c,...(e.tirets?[6,'TIRETS']:[]),10,nb(a[0]),20,nb(a[1]),30,'0.0',11,nb(b[0]),21,nb(b[1]),31,'0.0')}}
  else if(e.t&&e.p.every(Number.isFinite)){const a={g:0,c:1,d:2}[e.a||'g'];dire(0,'TEXT',8,c,10,nb(e.p[0]),20,nb(e.p[1]),30,'0.0',40,nb(e.h||6),1,net(e.t),...(e.r?[50,nb(e.r)]:[]),...(a?[72,a,11,nb(e.p[0]),21,nb(e.p[1]),31,'0.0']:[]))}}
 dire(0,'ENDSEC',0,'EOF');
 return Uint8Array.from(L.join('\r\n')+'\r\n',c=>c.charCodeAt(0))}
// Une ligne de longueur `l` interrompue par des ouvertures [de, à] : ce qui en reste.
const percer=(s0,s1,trous)=>{const r=[];let u=s0;for(const[a,b]of[...trous].sort((p,q)=>p[0]-q[0])){if(a>u+.01)r.push([u,Math.min(a,s1)]);u=Math.max(u,b)}if(s1>u+.01)r.push([u,s1]);return r};
const api={ecrire,percer,calque,net};
if(typeof module!=='undefined')module.exports=api;else racine.Dxf=api;
})(globalThis);
