// La barre du bas, sur un téléphone ou une tablette debout : la page y fait plus de dix écrans de haut, et chaque partie s'y trouve d'un pouce. Elle dit aussi
// où l'on est. Rien ici ne connaît la charpente : les boutons nomment leur partie, et la page dit quoi faire avant d'y aller.
(function(racine){
'use strict';
const $=i=>document.getElementById(i),calme=matchMedia('(prefers-reduced-motion:reduce)'),large=matchMedia('(min-width:960px)'),MARGE=14;
const boutons=()=>[...$('barre').querySelectorAll('button')];
// Le titre de la partie où mène un bouton ; rien pour le dessin, qui est en haut de la page.
const titre=b=>{const e=$(b.dataset.vers);return e&&(e.matches('h2')?e:e.querySelector('h2'))};
// Ce qui restera collé au-dessus d'un titre : le dessin réduit d'un téléphone, jusqu'à la fiche du mur. Il s'en va avec les réglages : les quantités ont tout
// l'écran. Sur un écran large, où il a sa colonne, et sur un téléphone couché, rien.
const fixe=document.querySelector('.fixe'),cadre=e=>e.getBoundingClientRect();
const colle=e=>large.matches||getComputedStyle(fixe).position!=='sticky'||cadre(e).top-MARGE>cadre(fixe.parentNode).bottom?0:fixe.offsetHeight+(parseFloat(fixe.style.top)||0);
const ecartDe=e=>cadre(e).top-colle(e)-MARGE,glisser=y=>scrollTo({top:Math.max(0,y),behavior:calme.matches?'auto':'smooth'});
// Amène un titre en haut de l'écran, sous ce qui y reste collé. Un lecteur d'écran reprend de là.
function mener(e){e.tabIndex=-1;e.focus({preventScroll:true});glisser(scrollY+ecartDe(e))}

// `cap` : le bouton qu'on vient de toucher. Il reste allumé pendant que la page défile vers sa partie, sans que celles d'entre les deux s'allument en chemin.
let cap=null,montre=0,allume=null;
const allumer=b=>{if(b===allume)return;allume?.removeAttribute('aria-current');b?.setAttribute('aria-current','true');allume=b};
// Où l'on est : la dernière partie dont le titre est entré dans le haut de la place libre ; au bout de la page, la dernière de toutes. En 3D, pas au dessin.
function suivre(){
  if(cap||!$('barre').offsetWidth)return;
  const B=boutons(),h=Math.max(0,cadre(fixe).bottom),seuil=h+(innerHeight-h)*.3;let b=$('p-plan').hidden?null:B[0];
  for(const o of B){const e=titre(o);if(e?.offsetWidth&&cadre(e).top<=seuil)b=o}
  if(scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-2)b=B[B.length-1];
  allumer(b)}
// Au bout du chemin, la page a pu changer de hauteur : on se remet juste.
function arriver(){clearTimeout(montre);if(!cap)return;const e=titre(cap),d=e?ecartDe(e):0;cap=null;if(Math.abs(d)>2)scrollBy(0,d);suivre()}

// Le mur choisi prête sa lettre au bouton des murs, comme sur le plan : elle bouge un peu quand elle change, pour dire où est sa fiche.
function mur(nom,interieur,quoi){const i=$('barre').querySelector('i');if(i.textContent!==nom)i.classList.add('neuve');i.textContent=nom;i.classList.toggle('bleue',interieur);
  i.parentNode.setAttribute('aria-label',`Murs, fiche ${quoi} ${nom}`);const k=$('k-lettre');if(k.disabled)k.removeAttribute('aria-label');else k.setAttribute('aria-label',`Fiche ${quoi} ${nom}`)}

// Mène à une partie, comme son bouton ; `avant` : ce que la page fait d'abord.
let avant=()=>{};
function aller(vers){const b=boutons().find(o=>o.dataset.vers===vers);avant();cap=b;allumer(b);clearTimeout(montre);montre=setTimeout(arriver,1500);const t=titre(b);if(t)mener(t);else glisser(0)}
// Sur un écran large, la colonne de droite va d'elle-même à ce qu'on vient de choisir sur le plan. Pas si on l'a déjà sous les yeux : son titre s'y voit, ou elle
// occupe le milieu de la place que laisse le clavier.
function venir(vers){
  if(!large.matches)return;const s=$(vers),e=s.querySelector('h2'),b=cadre(s),t=cadre(e),bas=Math.min(innerHeight,...[...document.querySelectorAll('.clavier:not([hidden])')].map(c=>cadre(c).top));
  if(!(t.top>=0&&t.bottom<=bas)&&!(b.top<=bas/2&&b.bottom>=bas/2))glisser(scrollY+ecartDe(e))}

function monter(f){
  avant=f;$('barre').onclick=e=>{const b=e.target.closest('button');if(b)aller(b.dataset.vers)};$('barre').querySelector('i').onanimationend=e=>e.target.classList.remove('neuve');
  let tour=0;const voir=()=>{tour||=requestAnimationFrame(()=>{tour=0;suivre()})};
  addEventListener('scroll',voir,{passive:true});addEventListener('scrollend',arriver);new ResizeObserver(voir).observe(document.body);
  // Le doigt qui reprend la page en main abandonne le chemin.
  for(const t of['touchstart','wheel','keydown'])addEventListener(t,()=>{cap=null},{passive:true});
  // Pendant qu'on écrit, le clavier du téléphone prend le bas de l'écran. Android le ferme sans quitter le champ : la hauteur qui reste à la page le dit.
  const champ=()=>!!document.activeElement?.matches('textarea,input:not([type=range],[type=checkbox],[type=file])'),ecrire=o=>document.body.toggleAttribute('data-ecrit',o),v=window.visualViewport,haut=()=>v.height*v.scale;
  addEventListener('focusin',()=>ecrire(champ()));addEventListener('focusout',()=>ecrire(false));
  if(v){let l=innerWidth,pleine=haut();v.addEventListener('resize',()=>{pleine=innerWidth===l?Math.max(pleine,haut()):haut();l=innerWidth;if(champ())ecrire(haut()<pleine*.8)})}
  suivre()}

racine.Barre={monter,aller,venir,mur};
})(window);
