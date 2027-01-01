// Se déplacer dans la 3D : clic droit, roulette, Maj, molette et flèches à l'ordinateur ; deux doigts et mode « Se déplacer » au téléphone ; la marche à l'intérieur.
import {ouvrir} from "./commun.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+JSON.stringify(d));
// La dernière image demandée aux ouvriers dit où l'œil se trouve.
const espion=()=>{const f=Worker.prototype.postMessage;Worker.prototype.postMessage=function(m,...r){if(m?.t==="image")window.__vue={pas:[...m.pas],tour:m.tour,site:m.site,k:m.loupe.k,cad:m.cad};return f.call(this,m,...r)}};
const pres=(a,b,e=.5)=>Math.abs(a-b)<=e,nul=v=>v.pas.every(t=>t===0);
{const {p,c,fin}=await ouvrir({w:1280,h:800,dpr:1,port:8280,avant:espion});const vue=async()=>{await p.waitForTimeout(220);return p.evaluate(()=>window.__vue)},tout=()=>p.isVisible('#z-vue [data-z="0"]');
 await p.click('[data-n="Rectangle"]');await p.keyboard.press("Escape");await p.click("#voir");await p.waitForFunction(()=>window.__vue,null,{timeout:60000});await p.waitForTimeout(1500);
 const s=await p.locator("#scene").boundingBox(),m=[s.x+s.width/2,s.y+s.height/2],glisser=async(b,dx,dy,maj)=>{if(maj)await p.keyboard.down("Shift");await p.mouse.move(...m);await p.mouse.down({button:b});for(let i=1;i<=6;i++)await p.mouse.move(m[0]+dx*i/6,m[1]+dy*i/6);await p.mouse.up({button:b});if(maj)await p.keyboard.up("Shift");return vue()};
 // La charpente se lève toute seule en tournant : on l'arrête avant de mesurer.
 if(await p.getAttribute("#lever","data-jeu")!=null)await p.click("#lever");const a=await vue();verifier("au départ, rien n’est déplacé",nul(a)&&!(await tout()),a);await p.screenshot({path:"deplacer-1.png"});
 let b=await glisser("right",160,60);verifier("le clic droit déplace sans tourner",!nul(b)&&b.tour===a.tour&&b.site===a.site,b);verifier("« Tout voir » paraît",await tout());await p.waitForTimeout(1200);await p.screenshot({path:"deplacer-2.png"});
 const d=await glisser("right",-160,-60);verifier("le geste inverse ramène au même endroit",d.pas.every(t=>pres(t,0,3)),d);
 const r=await glisser("middle",100,0);verifier("la roulette enfoncée déplace aussi",!nul(r)&&r.tour===a.tour,r);await p.click('#z-vue [data-z="0"]');const z=await vue();verifier("« Tout voir » remet tout en place",nul(z)&&z.k===1&&!(await tout()),z);
 const j=await glisser("left",0,120,true);verifier("Maj et bouton gauche : la maison descend, l’œil monte",j.pas[2]>20&&j.tour===a.tour,j);await p.click('#z-vue [data-z="0"]');
 const t=await glisser("left",120,0);verifier("le bouton gauche tourne toujours",t.tour!==a.tour&&nul(t),t);
 await p.mouse.move(...m);const y=await p.evaluate(()=>scrollY);await p.mouse.wheel(0,-240);const w=await vue();verifier("la molette grossit, la page ne défile pas",w.k>1.2&&await p.evaluate(()=>scrollY)===y,w);await p.click('#z-vue [data-z="0"]');
 const loin=await glisser("right",900,500),l2=await glisser("right",900,500);verifier("on ne perd pas la maison",loin.pas.concat(l2.pas).every(v=>Math.abs(v)<700),l2);await p.click('#z-vue [data-z="0"]');
 await p.focus("#scene");const k0=await vue();await p.keyboard.press("ArrowRight");const k1=await vue();await p.keyboard.press("Shift+ArrowRight");const k2=await vue();verifier("flèches : tourner ; avec Maj : déplacer",k1.tour!==k0.tour&&nul(k1)&&!nul(k2)&&k2.tour===k1.tour,[k0,k1,k2]);
 // À l'intérieur : on marche, puis on tourne la tête sans changer de place.
 await p.click('#vues [data-v="1"]');const i0=await vue();verifier("changer de vue remet à zéro",nul(i0),i0);const oeil=()=>p.evaluate(()=>window.__vue);
 await p.focus("#scene");for(let i=0;i<3;i++)await p.keyboard.press("ArrowUp");const i1=await vue();verifier("flèche vers le haut : on avance, à la même hauteur",Math.hypot(i1.pas[0],i1.pas[1])>30&&i1.pas[2]===0,i1);await p.waitForTimeout(1500);await p.screenshot({path:"deplacer-3.png"});
 const i2=await glisser("left",80,60);verifier("le bouton gauche tourne la tête et l’incline",i2.tour!==i1.tour&&i2.site!==i1.site,[i1,i2]);await p.click('#z-vue [data-z="0"]');const i3=await vue();verifier("« Tout voir » ramène au milieu",nul(i3)&&i3.site===i0.site,i3);await fin();}
{const {p,c,fin}=await ouvrir({w:390,h:844,port:8281,avant:espion}),cdp=await c.newCDPSession(p);const vue=async()=>{await p.waitForTimeout(250);return p.evaluate(()=>window.__vue)};
 const T=(type,pts)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))});
 await p.tap('[data-n="Rectangle"]');await p.tap("#k-fermer");await p.evaluate(()=>scrollTo(0,0));await p.tap('[data-o="maison"]');await p.waitForFunction(()=>window.__vue,null,{timeout:60000});await p.waitForTimeout(1500);
 const a=await vue();await T("touchStart",[[170,250]]);await T("touchStart",[[170,250],[230,250]]);for(let i=1;i<=8;i++)await T("touchMove",[[170+i*8,250+i*5],[230+i*8,250+i*5]]);await T("touchEnd",[]);const b=await vue();
 verifier("deux doigts déplacent sans grossir ni tourner",!nul(b)&&pres(b.k,1,.03)&&b.tour===a.tour,b);await p.waitForTimeout(1200);await p.screenshot({path:"deplacer-4.png"});
 await p.tap('#z-vue [data-z="0"]');await p.tap('#z-vue [data-z="m"]');verifier("le mode « Se déplacer » est allumé",await p.getAttribute('#z-vue [data-z="m"]',"aria-pressed")==="true");
 const y0=await p.evaluate(()=>scrollY);await T("touchStart",[[200,250]]);for(let i=1;i<=8;i++)await T("touchMove",[[200-i*9,250-i*9]]);await T("touchEnd",[]);const d=await vue();verifier("un doigt déplace, la page ne défile pas",!nul(d)&&d.tour===a.tour&&await p.evaluate(()=>scrollY)===y0,d);
 await p.waitForTimeout(450);await p.tap('#z-vue [data-z="m"]');await p.tap('#z-vue [data-z="0"]');await T("touchStart",[[200,250]]);for(let i=1;i<=8;i++)await T("touchMove",[[200-i*9,250]]);await T("touchEnd",[]);const e=await vue();verifier("mode éteint : un doigt tourne",nul(e)&&e.tour!==a.tour,e);
 for(const w of[320,390,412]){await p.setViewportSize({width:w,height:780});await p.waitForTimeout(150);const q=await p.locator("#z-vue").boundingBox(),n=await p.locator("#n-vue").boundingBox();verifier(`boutons dans le cadre à ${w}`,q.x>=0&&q.x+q.width<=w&&(!n||n.x+n.width<=q.x),[q,n])}
 await fin();}
