const stage = document.querySelector('main');
const seal = document.querySelector('#seal');
const details = document.querySelector('.details');
const closeButton = document.querySelector('#close');

const sky=document.querySelector('.stars');
const stars=[[50,17,6],[23,45,4],[76,53,6],[48,76,4],[32,61,2],[68,35,3],[18,57,3],[75,70,2],[24,32,2],[62,84,3],[39,9,2],[30,81,4]];
for(let i=0;i<145;i++){
 const [x,y,size]=stars[i]||[Math.random()*100,Math.random()*100,.15+Math.random()*.42];
 const star=document.createElement('i');
 if(size>1)star.className='spark';
 star.style.cssText='left:'+x+'%;top:'+y+'%;translate:-50% -50%;--w:'+size+'cqw;--t:'+(1.5+Math.random()*3)+'s;--d:-'+Math.random()*5+'s';
 sky.append(star);
}
const sound = document.querySelector('audio');
function playMusic(){
 if (!document.hidden && stage.classList.contains('open')) {
   sound.play().catch(()=>{});
 }
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden) sound.pause();
 else playMusic();
});
window.addEventListener('pagehide',()=>sound.pause());
window.addEventListener('pageshow',playMusic);

seal.onclick=()=>{
 seal.disabled=true;
 stage.classList.add('open');
 sound.currentTime=0;
 playMusic();
 setTimeout(()=>{details.inert=false;closeButton.focus({preventScroll:true})},3100);
};
closeButton.onclick=()=>{
 details.inert=true;
 stage.classList.remove('open');
 sound.pause();
 setTimeout(()=>{seal.disabled=false;seal.focus({preventScroll:true})},3100);
};
for(const button of document.querySelectorAll('[data-panel]')){
  button.onclick=()=>document.getElementById(button.dataset.panel).showModal();
}
for(const dialog of document.querySelectorAll('dialog')){
  dialog.querySelector('.dismiss').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    if(e.target===dialog && !dialog.matches(':hover')) dialog.close();
  };
}
document.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  const data=new FormData(e.target);
  const message='Hola, soy '+data.get('guest').trim()+'. Sobre tu fiesta del 30 de diciembre: '+data.get('reply');
  window.open('https://wa.me/34681091919?text='+encodeURIComponent(message),'_blank','noopener');
};
