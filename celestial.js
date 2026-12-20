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
let sound;
function startNocturne(){
  if(!window.AudioContext) return;
  if(!sound){
    sound = new AudioContext();
    const score = [[146.83,220,349.23,440],[116.54,174.61,293.66,440],[130.81,196,329.63,392],[110,164.81,277.18,329.63]];
    let measure=0;
    function chord(){
      if(sound.state!=='running') return;
      const start=sound.currentTime;
      score[measure++ % score.length].forEach((frequency,i)=>{
        const tone=sound.createOscillator();
        const envelope=sound.createGain();
        const t=start+i*.61;
        tone.frequency.value=frequency;
        envelope.gain.setValueAtTime(0,t);
        envelope.gain.linearRampToValueAtTime(.035,t+.18);
        envelope.gain.exponentialRampToValueAtTime(.0001,t+5);
        tone.connect(envelope).connect(sound.destination);
        tone.start(t);
        tone.stop(t+5);
      });
    }
    sound.resume().then(chord);
    setInterval(chord,4200);
  } else sound.resume();
}
document.addEventListener('visibilitychange',()=>{
  if(sound && stage.classList.contains('open')){
    if(document.hidden) sound.suspend();
    else sound.resume();
  }
});

seal.onclick=()=>{
 seal.disabled=true;
 stage.classList.add('open');
 startNocturne();
 setTimeout(()=>{details.inert=false;closeButton.focus({preventScroll:true})},3100);
};
closeButton.onclick=()=>{
 details.inert=true;
 stage.classList.remove('open');
 sound?.suspend();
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
