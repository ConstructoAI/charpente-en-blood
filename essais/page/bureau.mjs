// À la souris, sur un écran d'ordinateur : un T d'un seul trait, des cotes au clavier, les trois vues 3D.
import {ouvrir} from "./commun.mjs"; const {p,fin}=await ouvrir({w:1180,h:820,dpr:1,port:8125});
const bx=await p.locator("#plan").boundingBox(),S=[[.3,.12],[.72,.12],[.72,.45],[.58,.45],[.58,.86],[.44,.86],[.44,.45],[.3,.45]].map(([a,o])=>[bx.x+a*bx.width,bx.y+o*bx.height]);
await p.mouse.move(...S[0]);await p.mouse.down();for(let i=0;i<S.length;i++){const a=S[i],q=S[(i+1)%S.length];for(let k=1;k<=10;k++)await p.mouse.move(a[0]+(q[0]-a[0])*k/10,a[1]+(q[1]-a[1])*k/10)}await p.mouse.up();await p.waitForTimeout(200);
for(const t of["3","0","Tab","4","Enter","1","6","Enter"])await p.keyboard.press(t);await p.waitForTimeout(150);await p.screenshot({path:"bureau-plan.png"});await p.keyboard.press("Escape");console.log((await p.locator("#cotes li").allTextContents()).join(" | "));
await p.click("#voir");await p.waitForTimeout(14000);await p.screenshot({path:"bureau-3d.png"});for(const[v,n]of[["1","interieur"],["2","dessus"]]){await p.click(`#vues [data-v="${v}"]`);await p.waitForTimeout(5000);await p.screenshot({path:`bureau-${n}.png`})}
console.log("débordement",await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await fin();
