// Les règles du Code que le moteur applique de lui-même, vérifiées sur des maisons entières : un essai par article.
// CNB 2020, Division B, en vigueur au Québec. Chaque mesure vient des pièces.  node essais/moteur/normes.mjs
import {maison,OPT} from "./etages.mjs";
const MM=25.4,f=v=>+v.toFixed(2),rect=(x0,y0,x1,y1)=>[x0,y0,x1,y0,x1,y1,x0,y1];let rates=0;
const regle=(article,texte,essayer)=>{let n=0,ratees=0;const fautes=[];essayer((bon,detail)=>{n++;if(!bon&&ratees++<4)fautes.push(detail)});if(ratees||!n)rates++;console.log(`${ratees||!n?"ÉCHOUÉ":"réussi"}  ${article} ${texte} : ${n} vérifications${ratees?`, ${ratees} en défaut`:""}`);for(const t of fautes)console.log("        "+t)};

regle("9.23.10.6.","poteaux de chaque côté d'une ouverture",ok=>{
 for(const large of [30,72,96,111,118,119,144,192])for(const entraxe of [12,16,24])for(const [nom,mur,cloisons] of [["mur du contour",0,[]],["mur porteur intérieur",4,[5.5,168,474.5,168,3.5,1,0]],["cloison",4,[5.5,168,474.5,168,3.5,0,0]]]){
  const a=101.5,b=a+large,P=maison({contour:rect(0,0,480,336),baies:[mur,a,b,0,0],cloisons,options:OPT({entraxe,sorte:0})}).P.filter(q=>q.mur===mur),n=nom!=="cloison"&&large*MM>3000?2:1,cas=`${nom}, ${large} po, aux ${entraxe}`;
  const H=P.filter(q=>q.genre==="Huisserie"),L=P.filter(q=>q.genre==="Linteau"||q.genre==="Chevetre"),T=P.filter(q=>q.genre==="Poteau"&&q.creux<.01);
  ok(H.length===2*n,`${cas} : ${H.length} huisseries au lieu de ${2*n}`);
  for(const [cote,x] of [["gauche",a-1.5*n],["droite",b+1.5*n]])ok(T.some(q=>Math.abs((cote==="gauche"?q.s1:q.s0)-x)<.02),`${cas} : pas de poteau de pleine hauteur à ${cote}`);
  // Le linteau porte sur ses huisseries : 76 mm au-delà de 3 m, 38 mm en deçà.
  const appui=Math.min(...L.map(q=>Math.min(a-q.s0,q.s1-b)))*MM;ok(L.length>0&&appui>=(nom!=="cloison"&&large*MM>3000?76:38),`${cas} : linteau appuyé sur ${f(appui)} mm`)}});
if(rates)process.exit(1);
