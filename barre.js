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
let cap=null,montre=0;
const allumer=b=>{for(const o of boutons())if(o===b)o.setAttribute('aria-current','true');else o.removeAttribute('aria-current')};
// Où l'on est : la dernière partie dont le titre est entré dans le haut de la place libre ; au bout de la page, la dernière de toutes. En 3D, pas au dessin.
function suivre(){
  if(cap||!$('barre').offsetWidth)return;
  const B=boutons(),h=Math.max(0,cadre(fixe).bottom),seuil=h+(innerHeight-h)*.3;let b=$('p-plan').hidden?null:B[0];
  for(const o of B){const e=titre(o);if(e?.offsetWidth&&cadre(e).top<=seuil)b=o}
  if(scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-2)b=B[B.length-1];
  allumer(b)}
// Au bout du chemin, la page a pu changer de hauteur : on se remet juste.
function arriver(){clearTimeout(montre);if(!cap)return;const e=titre(cap),d=e?ecartDe(e):0;cap=null;if(Math.abs(d)>2)scrollBy(0,d);suivre()}

// Le mur choisi prête sa lettre au bouton des murs, comme sur le plan.
function mur(nom,interieur,quoi){const i=$('barre').querySelector('i');i.textContent=nom;i.classList.toggle('bleue',interieur);i.parentNode.setAttribute('aria-label',`Murs, fiche ${quoi} ${nom}`)}

// `avant` : ce que la page fait avant de mener à une partie.
function monter(avant){
  $('barre').onclick=e=>{const b=e.target.closest('button');if(!b)return;avant();cap=b;allumer(b);clearTimeout(montre);montre=setTimeout(arriver,1500);const t=titre(b);if(t)mener(t);else glisser(0)};
  let tour=0;const voir=()=>{tour||=requestAnimationFrame(()=>{tour=0;suivre()})};
  addEventListener('scroll',voir,{passive:true});addEventListener('scrollend',arriver);new ResizeObserver(voir).observe(document.body);
  // Le doigt qui reprend la page en main abandonne le chemin.
  for(const t of['touchstart','wheel','keydown'])addEventListener(t,()=>{cap=null},{passive:true});
  // Pendant qu'on écrit, le clavier du téléphone prend le bas de l'écran. Android le ferme sans quitter le champ : la hauteur qui reste à la page le dit.
  const champ=()=>!!document.activeElement?.matches('textarea,input:not([type=range],[type=checkbox],[type=file])'),ecrire=o=>document.body.toggleAttribute('data-ecrit',o),v=window.visualViewport,haut=()=>v.height*v.scale;
  addEventListener('focusin',()=>ecrire(champ()));addEventListener('focusout',()=>ecrire(false));
  if(v){let l=innerWidth,pleine=haut();v.addEventListener('resize',()=>{pleine=innerWidth===l?Math.max(pleine,haut()):haut();l=innerWidth;if(champ())ecrire(haut()<pleine*.8)})}
  suivre()}

racine.Barre={monter,mener,mur};
})(window);
