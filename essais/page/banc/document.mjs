// Un document HTML tenu dans Node, juste assez complet pour que la page s'y croie chez elle : il lit le HTML, trouve un élément par son sélecteur, garde
// le texte et les attributs, et fait suivre un clic à ceux qui l'écoutent. Rien n'a de place ni de grandeur : toutes les boîtes mesurent la même chose.

// ── Les sélecteurs ── Ceux dont la page se sert : étiquette, #numéro, .classe, [attribut], :not(…), :first-child, :last-child, :focus, :checked, :disabled.
const MORCEAU=/^(\*|[a-zA-Z][\w-]*)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:=("[^"]*"|'[^']*'|[^\]]*))?\]|:not\(((?:[^()]|\([^()]*\))*)\)|:([\w-]+)/y;
const sansGuillemets=s=>s.replace(/^["']|["']$/g,"");

// Coupe un texte à chaque `signe`, sauf entre parenthèses, crochets ou guillemets.
function couper(texte,signe){
 const parts=[];let dedans=0,guillemet=null,part="";
 for(const c of texte){
  if(guillemet){if(c===guillemet)guillemet=null}
  else if(c==='"'||c==="'")guillemet=c;
  else if(c==="("||c==="[")dedans++;
  else if(c===")"||c==="]")dedans--;
  if(c===signe&&!dedans&&!guillemet){parts.push(part);part=""}else part+=c;
 }
 return[...parts,part].map(p=>p.trim()).filter(Boolean)}

// Vrai si l'élément répond à un sélecteur sans espace.
function repond(e,selecteur){
 for(let i=0;i<selecteur.length;){
  MORCEAU.lastIndex=i;const m=MORCEAU.exec(selecteur);if(!m)throw new Error(`sélecteur inconnu du banc : ${selecteur}`);
  i=MORCEAU.lastIndex;const[,etiquette,id,classe,attribut,valeur,sauf,etat]=m;
  if(etiquette){if(etiquette!=="*"&&e.localName!==etiquette.toLowerCase())return false}
  else if(id){if(e.id!==id)return false}
  else if(classe){if(!e.classList.contains(classe))return false}
  else if(attribut){const v=e.getAttribute(attribut);if(v==null||valeur!=null&&v!==sansGuillemets(valeur))return false}
  else if(sauf!=null){if(couper(sauf,",").some(s=>repond(e,s)))return false}
  else if(etat==="first-child"){if(e.parentNode?.children[0]!==e)return false}
  else if(etat==="last-child"){if(e.parentNode?.children.at(-1)!==e)return false}
  else if(etat==="focus"){if(e.ownerDocument.activeElement!==e)return false}
  else if(etat==="checked"||etat==="disabled"){if(!e[etat])return false}
  else throw new Error(`sélecteur inconnu du banc : ${selecteur}`);
 }
 return true}

// La même chose, avec ses ancêtres : « a b » et « a > b ».
function convient(e,selecteur){
 const suite=couper(selecteur.replace(/\s*>\s*/g," >")," "),nu=s=>s.replace(/^>/,"");
 if(!repond(e,nu(suite.at(-1))))return false;
 for(let i=suite.length-1;i>0;i--){
  const s=nu(suite[i-1]);e=e.parentNode;
  if(suite[i][0]!==">")while(e instanceof Element&&!repond(e,s))e=e.parentNode;
  if(!(e instanceof Element)||!repond(e,s))return false;
 }
 return true}

// ── Les nœuds ──
const SIGNES={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:"\u00a0"};
const decoder=s=>s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi,(tout,c)=>c[0]!=="#"?SIGNES[c]??tout:String.fromCodePoint(/x/i.test(c[1])?parseInt(c.slice(2),16):+c.slice(1)));
const encoder=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const enChameau=s=>s.replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),enTirets=s=>s.replace(/[A-Z]/g,c=>"-"+c.toLowerCase());
const detacher=n=>{const p=n.parentNode;if(p){p.childNodes.splice(p.childNodes.indexOf(n),1);n.parentNode=null}};
const enNoeud=n=>n instanceof Element||n instanceof Texte?n:new Texte(n);

// Un élément et tout ce qu'il contient, dans l'ordre du document, sans lui-même.
function*descendance(e){for(const c of e.childNodes)if(c instanceof Element){yield c;yield*descendance(c)}}

export class Texte{
 constructor(t){this.t=String(t);this.nodeType=3;this.parentNode=null}
 get textContent(){return this.t}set textContent(v){this.t=String(v)}
 get nodeValue(){return this.t}get outerHTML(){return encoder(this.t)}
 remove(){detacher(this)}cloneNode(){return new Texte(this.t)}
}

export class Element{
 constructor(etiquette,doc){
  Object.assign(this,{localName:etiquette.toLowerCase(),tagName:etiquette.toUpperCase(),nodeName:etiquette.toUpperCase(),nodeType:1,ownerDocument:doc,attrs:new Map(),childNodes:[],parentNode:null,ecouteurs:{}});
  const a=this.attrs,cle=k=>"data-"+enTirets(k);
  this.dataset=new Proxy({},{get:(_,k)=>typeof k==="symbol"?undefined:a.get(cle(k)),set:(_,k,v)=>{a.set(cle(k),String(v));return true},deleteProperty:(_,k)=>{a.delete(cle(k));return true},has:(_,k)=>a.has(cle(k)),
   ownKeys:()=>[...a.keys()].filter(k=>k.startsWith("data-")).map(k=>enChameau(k.slice(5))),getOwnPropertyDescriptor:(_,k)=>({enumerable:true,configurable:true,value:a.get(cle(k))})});
  this.style=new Proxy({},{get:(t,k)=>k==="setProperty"?(c,v)=>{t[c]=String(v)}:k==="removeProperty"?c=>{delete t[c]}:k==="getPropertyValue"?c=>t[c]??"":t[k]??"",set:(t,k,v)=>{t[k]=String(v);return true}});
  const classes=()=>new Set((a.get("class")||"").split(/\s+/).filter(Boolean)),changer=f=>{const s=classes(),r=f(s);a.set("class",[...s].join(" "));return r};
  this.classList={contains:c=>classes().has(c),add:(...l)=>changer(s=>l.forEach(c=>s.add(c))),remove:(...l)=>changer(s=>l.forEach(c=>s.delete(c))),toggle:(c,force)=>changer(s=>{const oui=force===undefined?!s.has(c):!!force;s[oui?"add":"delete"](c);return oui})};
 }
 // Les attributs.
 getAttribute(k){return this.attrs.get(k)??null}hasAttribute(k){return this.attrs.has(k)}removeAttribute(k){this.attrs.delete(k)}
 setAttribute(k,v){this.attrs.set(k,String(v));if(k==="value")this._valeur=String(v)}setAttributeNS(_,k,v){this.setAttribute(k,v)}
 toggleAttribute(k,force){const oui=force===undefined?!this.attrs.has(k):!!force;if(oui)this.attrs.set(k,"");else this.attrs.delete(k);return oui}
 get className(){return this.attrs.get("class")||""}set className(v){this.attrs.set("class",v)}
 get checked(){return this._coche??this.attrs.has("checked")}set checked(v){this._coche=!!v}
 get value(){
  if(this.localName==="option")return this.getAttribute("value")??this.textContent;
  if(this.localName==="select"&&this._valeur==null)return this.querySelector("option")?.value??"";
  return this._valeur??this.attrs.get("value")??""}
 set value(v){this._valeur=String(v)}
 get options(){return this.querySelectorAll("option")}
 // La parenté.
 get children(){return this.childNodes.filter(n=>n instanceof Element)}get childElementCount(){return this.children.length}get parentElement(){return this.parentNode instanceof Element?this.parentNode:null}
 get firstChild(){return this.childNodes[0]||null}get lastChild(){return this.childNodes.at(-1)||null}get firstElementChild(){return this.children[0]||null}get lastElementChild(){return this.children.at(-1)||null}
 voisin(liste,pas){const l=this.parentNode?.[liste]||[];return l[l.indexOf(this)+pas]||null}
 get nextSibling(){return this.voisin("childNodes",1)}get nextElementSibling(){return this.voisin("children",1)}get previousElementSibling(){return this.voisin("children",-1)}
 get isConnected(){let n=this;while(n.parentNode)n=n.parentNode;return n===this.ownerDocument}
 contains(n){while(n&&n!==this)n=n.parentNode;return!!n}
 // Ajouter, déplacer, retirer.
 placer(liste,rang){for(const o of liste){
  const n=enNoeud(o),L=n.localName==="#fragment"?[...n.childNodes]:[n];
  for(const q of L){if(q.parentNode===this&&this.childNodes.indexOf(q)<rang)rang--;detacher(q);q.parentNode=this;this.childNodes.splice(rang++,0,q)}}}
 append(...l){this.placer(l,this.childNodes.length)}prepend(...l){this.placer(l,0)}appendChild(n){this.append(n);return n}
 insertBefore(n,repere){this.placer([n],repere?this.childNodes.indexOf(repere):this.childNodes.length);return n}
 before(...l){this.parentNode?.placer(l,this.parentNode.childNodes.indexOf(this))}after(...l){this.parentNode?.placer(l,this.parentNode.childNodes.indexOf(this)+1)}
 vider(){for(const n of this.childNodes)n.parentNode=null;this.childNodes=[]}
 replaceChildren(...l){this.vider();this.append(...l)}replaceWith(...l){this.before(...l);detacher(this)}remove(){detacher(this)}removeChild(n){detacher(n);return n}
 cloneNode(profond){const e=new Element(this.localName,this.ownerDocument);for(const[k,v]of this.attrs)e.attrs.set(k,v);if(profond)e.append(...this.childNodes.map(n=>n.cloneNode(true)));return e}
 // Le texte et le HTML.
 get textContent(){return this.childNodes.map(n=>n.textContent).join("")}set textContent(v){this.vider();if(v!=null&&v!=="")this.append(String(v))}
 get innerText(){return texteVu(this)}set innerText(v){this.textContent=v}
 get innerHTML(){return this.childNodes.map(n=>n.outerHTML).join("")}set innerHTML(v){this.vider();lireHTML(String(v),this,this.ownerDocument)}
 get outerHTML(){const a=[...this.attrs].map(([k,v])=>` ${k}="${encoder(v).replace(/"/g,"&quot;")}"`).join("");return`<${this.localName}${a}>${this.innerHTML}</${this.localName}>`}
 set outerHTML(v){const b=new Element("div",this.ownerDocument);b.innerHTML=v;this.replaceWith(...b.childNodes.slice())}
 insertAdjacentHTML(ou,html){const b=new Element("div",this.ownerDocument);b.innerHTML=html;this[{beforebegin:"before",afterbegin:"prepend",beforeend:"append",afterend:"after"}[ou]](...b.childNodes.slice())}
 // Chercher.
 matches(s){return couper(s,",").some(q=>convient(this,q))}
 closest(s){let e=this;while(e instanceof Element&&!e.matches(s))e=e.parentNode;return e instanceof Element?e:null}
 querySelectorAll(s){const Q=couper(s,","),trouves=[];for(const e of descendance(this))if(Q.some(q=>convient(e,q)))trouves.push(e);return trouves}
 querySelector(s){return this.querySelectorAll(s)[0]||null}getElementsByTagName(s){return this.querySelectorAll(s)}
 // Les gestes. Un clic remonte d'ancêtre en ancêtre, comme dans un navigateur.
 addEventListener(t,f){(this.ecouteurs[t]||=[]).push(f)}removeEventListener(t,f){this.ecouteurs[t]=(this.ecouteurs[t]||[]).filter(g=>g!==f)}
 dispatchEvent(e){
  let arret=false;e.target||=this;e.stopPropagation=()=>{arret=true};e.preventDefault=()=>{e.defaultPrevented=true};
  for(let n=this;n&&!arret;n=e.bubbles===false?null:n.parentNode){e.currentTarget=n;n["on"+e.type]?.call(n,e);for(const f of[...(n.ecouteurs?.[e.type]||[])])typeof f==="function"?f.call(n,e):f.handleEvent(e)}
  return!e.defaultPrevented}
 click(){if(!this.disabled)this.dispatchEvent({type:"click",clientX:0,clientY:0,detail:1,pointerType:"mouse"})}
 focus(){this.ownerDocument.activeElement=this}blur(){if(this.ownerDocument.activeElement===this)this.ownerDocument.activeElement=this.ownerDocument.body}select(){}
 setPointerCapture(){}releasePointerCapture(){}hasPointerCapture(){return false}
 // Des grandeurs de convenance : assez pour que la page calcule ses échelles, trop peu pour juger d'une mise en page.
 get clientWidth(){return/^(svg|canvas)$/.test(this.localName)?900:800}get clientHeight(){return 600}get scrollWidth(){return 800}get scrollHeight(){return 600}
 get offsetWidth(){return 120}get offsetHeight(){return 40}get offsetTop(){return 0}get offsetLeft(){return 0}get offsetParent(){return this.parentNode}
 getBoundingClientRect(){const w=this.clientWidth,h=this.clientHeight;return{x:0,y:0,left:0,top:0,right:w,bottom:h,width:w,height:h}}
 getBBox(){return{x:0,y:0,width:this.getComputedTextLength(),height:12}}getComputedTextLength(){return this.textContent.length*6.2}
 getScreenCTM(){return{a:1,b:0,c:0,d:1,e:0,f:0,inverse(){return this}}}createSVGPoint(){return{x:0,y:0,matrixTransform(){return this}}}get viewBox(){return{baseVal:{width:900,height:600}}}
 scrollIntoView(){}scrollTo(){}scrollBy(){}animate(){return{finished:Promise.resolve(),cancel(){},onfinish:null}}showModal(){this.open=true}close(){this.open=false}
 getContext(){const image=(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),t={measureText:s=>({width:String(s).length*6}),getImageData:(x,y,w,h)=>image(w,h),createImageData:image};return new Proxy(t,{get:(t,k)=>k in t?t[k]:()=>{}})}
 toDataURL(){return"data:image/jpeg;base64,"}
}
// Ces propriétés ne font que relire un attribut, en vrai ou faux ou en texte.
for(const k of["hidden","disabled","open"])Object.defineProperty(Element.prototype,k,{get(){return this.attrs.has(k)},set(v){this.toggleAttribute(k,!!v)}});
for(const k of["id","title","href","src","type","min","max","step","name","placeholder"])Object.defineProperty(Element.prototype,k,{get(){return this.attrs.get(k)||""},set(v){this.attrs.set(k,String(v))}});

// ── Lire du HTML ── Bien formé, comme celui de la page ; les fins que le HTML permet d'omettre (li, td, tr, p, option) sont devinées.
const SANS_FIN=new Set("area base br col embed hr img input link meta source track wbr".split(" ")),BRUT=new Set(["script","style","textarea","title"]);
const BALISE=/<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/gi,ATTRIBUT=/([^\s=/"']+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"']+))?/g;
const FERME={li:["li"],option:["option"],p:["p"],td:["td","th"],th:["td","th"],tr:["td","th","tr"]};
export function lireHTML(html,racine,doc){
 const pile=[racine],texte=(a,b)=>{if(b>a)pile.at(-1).append(new Texte(decoder(html.slice(a,b))))};let i=0,m;
 while(BALISE.lastIndex=i,m=BALISE.exec(html)){
  texte(i,m.index);i=BALISE.lastIndex;const[,fin,debut,attributs,seule]=m;
  if(fin){const j=pile.findLastIndex(e=>e.localName===fin.toLowerCase());if(j>0)pile.length=j;continue}
  if(!debut)continue;
  const e=new Element(debut,doc),nom=e.localName;for(const[,k,v]of attributs.matchAll(ATTRIBUT))e.attrs.set(k,v==null?"":decoder(sansGuillemets(v)));
  while(pile.length>1&&FERME[nom]?.includes(pile.at(-1).localName))pile.pop();
  pile.at(-1).append(e);
  if(BRUT.has(nom)){const f=i+html.slice(i).search(new RegExp("</"+nom,"i")),dedans=html.slice(i,f);e.append(new Texte(nom==="textarea"?decoder(dedans):dedans));i=html.indexOf(">",f)+1}
  else if(!seule&&!SANS_FIN.has(nom))pile.push(e);
 }
 texte(i,html.length)}

// ── Le texte qu'on voit ── Sans ce qui est caché ; une ligne par bloc.
const BLOC=new Set("div p li ul ol h1 h2 h3 h4 tr table section header footer label button option details summary dt dd dl main nav article fieldset".split(" "));
export function texteVu(e){
 if(e instanceof Texte)return e.t;if(e.hidden||["script","style","template"].includes(e.localName))return"";
 const t=e.childNodes.map(texteVu).join("");return BLOC.has(e.localName)?`\n${t}\n`:/^t[dh]$/.test(e.localName)?t+" ":t}

// Le document entier, tiré du HTML d'une page.
export function creerDocument(html){
 const doc=new Element("#document",null);doc.ownerDocument=doc;doc.nodeType=9;lireHTML(html,doc,doc);
 // Où est chaque numéro : tout se relit d'un coup quand un élément manque ou a quitté la page.
 const index=new Map(),relire=()=>{index.clear();for(const e of descendance(doc))if(e.id&&!index.has(e.id))index.set(e.id,e)};
 return Object.assign(doc,{documentElement:doc.querySelector("html"),head:doc.querySelector("head"),body:doc.querySelector("body"),activeElement:doc.querySelector("body"),
  getElementById(id){const e=index.get(id);if(e?.id===id&&e.isConnected)return e;relire();return index.get(id)??null},
  createElement:t=>new Element(t,doc),createElementNS:(_,t)=>new Element(t,doc),createTextNode:t=>new Texte(t),createDocumentFragment:()=>new Element("#fragment",doc)})}
