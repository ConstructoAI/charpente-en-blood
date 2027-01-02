// Un petit écrivain de PDF : format lettre, texte Helvetica, traits, rectangles et polygones. Origine en haut à gauche, en points.
(function(racine){
'use strict';
const N='278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number);
const G='278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'.split(' ').map(Number);
const SPEC={'’':146,'‘':145,'“':147,'”':148,'–':150,'—':151,'…':133,'œ':156,'Œ':140,'\u202f':160,'−':45,'≈':126,'€':128};
const code=c=>SPEC[c]??(c.charCodeAt(0)<256?c.charCodeAt(0):63);
const BASE='AAAAAA_CEEEEIIII_NOOOOO_OUUUUY__aaaaaa_ceeeeiiii_nooooo_ouuuuy_y',AUTRE={133:1000,140:1000,145:222,146:222,147:333,148:333,150:556,151:1000,156:944,160:278,176:400,177:584,178:333,179:333,183:278,188:834,189:834,190:834,198:1000,215:584,223:611,230:889,247:584};
const largeur=(t,s,gras)=>{let w=0;for(const ch of String(t)){const c=code(ch),T=gras?G:N;w+=c>=32&&c<127?T[c-32]:c>=192&&BASE[c-192]!=='_'?T[BASE.charCodeAt(c-192)-32]:AUTRE[c]??556}return w*s/1000};
const hex=t=>[...String(t)].map(c=>code(c).toString(16).padStart(2,'0')).join('');
const f=v=>(Math.round(v*100)/100).toString();
const coul=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255].map(v=>f(v/255)).join(' ')};

class Pdf{
  constructor(titre){this.titre=titre;this.pages=[];this.images=[];this.o=null;this.L=612;this.H=792}
  page(){this.o=[];this.pages.push(this.o);return this}
  // Options : c couleur du trait, f remplissage, e épaisseur, d tirets.
  _style({c='#000000',f:r,e=.7,d}){this.o.push(`${c?coul(c)+' RG ':''}${r?coul(r)+' rg ':''}${f(e)} w ${d?`[${d.join(' ')}] 0 d`:'[] 0 d'}`)}
  trait(x0,y0,x1,y1,s={}){this._style(s);this.o.push(`${f(x0)} ${f(this.H-y0)} m ${f(x1)} ${f(this.H-y1)} l S`);return this}
  rect(x,y,w,h,s={}){this._style(s);this.o.push(`${f(x)} ${f(this.H-y-h)} ${f(w)} ${f(h)} re ${s.f?(s.c?'B':'f'):'S'}`);return this}
  poly(anneaux,s={}){this._style(s);this.o.push(anneaux.map(p=>p.map((q,i)=>`${f(q[0])} ${f(this.H-q[1])} ${i?'l':'m'}`).join(' ')+' h').join(' ')+(s.f?(s.c?' B*':' f*'):' S'));return this}
  disque(x,y,r,s={}){this._style(s);const k=r*.5523,Y=this.H-y;this.o.push(`${f(x+r)} ${f(Y)} m ${f(x+r)} ${f(Y+k)} ${f(x+k)} ${f(Y+r)} ${f(x)} ${f(Y+r)} c ${f(x-k)} ${f(Y+r)} ${f(x-r)} ${f(Y+k)} ${f(x-r)} ${f(Y)} c ${f(x-r)} ${f(Y-k)} ${f(x-k)} ${f(Y-r)} ${f(x)} ${f(Y-r)} c ${f(x+k)} ${f(Y-r)} ${f(x+r)} ${f(Y-k)} ${f(x+r)} ${f(Y)} c ${s.f?(s.c?'B':'f'):'S'}`);return this}
  // Options : t taille, g gras, a alignement (g, c, d), c couleur, v texte vertical.
  texte(x,y,t,{t:s=10,g=false,a='g',c='#000000',v=false}={}){const w=largeur(t,s,g),r=a==='c'?w/2:a==='d'?w:0;
    this.o.push(`${coul(c)} rg BT /${g?'G':'N'} ${f(s)} Tf ${v?`0 1 -1 0 ${f(x)} ${f(this.H-y-r)}`:`1 0 0 1 ${f(x-r)} ${f(this.H-y)}`} Tm <${hex(t)}> Tj ET`);return this}
  // Ce qui se dessine d'ici `fin` reste dans ce rectangle.
  couper(x,y,w,h){this.o.push(`q ${f(x)} ${f(this.H-y-h)} ${f(w)} ${f(h)} re W n`);return this}
  fin(){this.o.push('Q');return this}
  // Une image JPEG, telle quelle : {octets, w, h}, posée dans le rectangle donné. Chaque page dit lesquelles elle montre.
  image(im,x,y,w,h){let k=this.images.indexOf(im);if(k<0)k=this.images.push(im)-1;(this.o.images||=new Set()).add(k);this.o.push(`q ${f(w)} 0 0 ${f(h)} ${f(x)} ${f(this.H-y-h)} cm /I${k} Do Q`);return this}
  octets(){
    const enc=new TextEncoder(),parts=[],pos=[];let n=0;const w=s=>{const b=typeof s==='string'?enc.encode(s):s;parts.push(b);n+=b.length},obj=(i,s)=>{pos[i]=n;w(`${i} 0 obj\n${s}\nendobj\n`)};
    w('%PDF-1.4\n');w(new Uint8Array([37,226,227,207,211,10]));
    const P=this.pages.length;obj(1,'<< /Type /Catalog /Pages 2 0 R /Lang (fr-CA) >>');obj(2,`<< /Type /Pages /Count ${P} /Kids [${this.pages.map((_,i)=>`${6+i*2} 0 R`).join(' ')}] >>`);
    for(const[i,b]of[[3,'Helvetica'],[4,'Helvetica-Bold']])obj(i,`<< /Type /Font /Subtype /Type1 /BaseFont /${b} /Encoding /WinAnsiEncoding >>`);
    obj(5,`<< /Title <feff${[...this.titre].map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('')}> /Producer (Constructo AI) >>`);
    this.pages.forEach((o,i)=>{obj(6+i*2,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.L} ${this.H}] /Resources << /Font << /N 3 0 R /G 4 0 R >>${o.images?` /XObject << ${[...o.images].map(k=>`/I${k} ${6+P*2+k} 0 R`).join(' ')} >>`:''} >> /Contents ${7+i*2} 0 R >>`);const s=o.join('\n');obj(7+i*2,`<< /Length ${s.length} >>\nstream\n${s}\nendstream`)});
    this.images.forEach((im,k)=>{const i=6+P*2+k;pos[i]=n;w(`${i} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.octets.length} >>\nstream\n`);w(im.octets);w('\nendstream\nendobj\n')});
    const m=6+P*2+this.images.length,x=n;w(`xref\n0 ${m}\n0000000000 65535 f \n${Array.from({length:m-1},(_,i)=>String(pos[i+1]).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size ${m} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${x}\n%%EOF`);
    const r=new Uint8Array(n);let k=0;for(const p of parts){r.set(p,k);k+=p.length}return r;
  }
}
Pdf.largeur=largeur;
if(typeof module!=='undefined')module.exports=Pdf;else racine.Pdf=Pdf;
})(typeof window!=='undefined'?window:globalThis);
