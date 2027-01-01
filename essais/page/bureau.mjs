// À la souris, sur un écran d'ordinateur : un T d'un seul trait, des cotes au clavier, les trois vues 3D.
import {ouvrir} from "./commun.mjs"; const {p,fin}=await ouvrir({w:1180,h:820,dpr:1,port:8125});
const bx=await p.locator("#plan").boundingBox(),S=[[.3,.12],[.72,.12],[.72,.45],[.58,.45],[.58,.86],[.44,.86],[.44,.45],[.3,.45]].map(([a,o])=>[bx.x+a*bx.width,bx.y+o*bx.height]);
await p.mouse.move(...S[0]);await p.mouse.down();for(let i=0;i<S.length;i++){const a=S[i],q=S[(i+1)%S.length];for(let k=1;k<=10;k++)await p.mouse.move(a[0]+(q[0]-a[0])*k/10,a[1]+(q[1]-a[1])*k/10)}await p.mouse.up();await p.waitForTimeout(200);
for(const t of["3","0","Tab","4","Enter","1","6","Enter"])await p.keyboard.press(t);await p.waitForTimeout(150);await p.screenshot({path:"bureau-plan.png"});await p.keyboard.press("Escape");console.log((await p.locator("#cotes li").allTextContents()).join(" | "));
await p.click("#voir");await p.waitForTimeout(14000);await p.screenshot({path:"bureau-3d.png"});for(const[v,n]of[["1","interieur"],["2","dessus"]]){await p.click(`#vues [data-v="${v}"]`);await p.waitForTimeout(5000);await p.screenshot({path:`bureau-${n}.png`})}
// Le dessin reste en pleine hauteur à gauche ; le clavier, les avis et les réglages se tiennent à droite, même sur un petit portable.
const juste=(quoi,ok)=>console.log(ok?"juste ":"ERREUR",quoi),cadre=s=>p.locator(s).boundingBox();await p.click('[data-o="plan"]');
for(const[w,h]of[[960,640],[1366,768],[1920,1080]]){await p.setViewportSize({width:w,height:h});await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(200);await p.click("#cotes li:first-child button");await p.waitForTimeout(150);
 const d=await cadre(".fixe"),k=await cadre("#clavier"),n=`${w} × ${h} : `;juste(n+"dessin en pleine hauteur",Math.abs(d.height-h)<2&&d.x===0);juste(n+"clavier à droite du dessin, tout entier à l’écran",k.x>=d.width-1&&k.y>=0&&k.y+k.height<=h+1);await p.keyboard.press("Escape");
 await p.click('#b-n [data-x="2"]');await p.waitForTimeout(200);const v=await cadre("#avis");juste(n+"avis à droite du dessin",v.x>=d.width-1&&v.x+v.width<=w);await p.click("#avis .fermer");await p.click('#b-n [data-x="1"]');
 await p.evaluate(()=>document.querySelector("#q-liste").scrollIntoView());await p.waitForTimeout(150);const e=await cadre(".fixe");juste(n+"dessin encore là devant les quantités",Math.abs(e.y)<2);juste(n+"rien ne déborde",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
await fin();
