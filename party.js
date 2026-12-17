const stage = document.querySelector('main');
const seal = document.querySelector('#seal');
const details = document.querySelector('.details');
const closeButton = document.querySelector('#close');
function candlelight(parent, points) {
  const lights = document.createElement('div');
  lights.className = 'lights';
  for (const [x,y] of points) {
    const flame = document.createElement('i');
    flame.className = 'flame';
    flame.style.left = x/360*100+'%';
    flame.style.top = y/640*100+'%';
    flame.style.animationDelay = -Math.random()*2+'s';
    flame.style.animationDuration = .65+Math.random()+'s';
    lights.append(flame);
  }
  parent.append(lights);
}
candlelight(document.querySelector('.scene'),[[9,436],[40,470],[107,503],[143,448],[182,391],[182,505],[219,448],[256,504],[306,493],[331,456]]);
candlelight(document.querySelector('.curtain'),[[22,399],[34,420],[49,439]]);
candlelight(document.querySelector('.right'),[[315,427],[330,411],[342,396]]);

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
  const delay=matchMedia('(prefers-reduced-motion:reduce)').matches?220:2500;
  setTimeout(()=>{
    details.inert=false;
    closeButton.focus({preventScroll:true});
  },delay);
  startNocturne();
};
closeButton.onclick=()=>{
  details.inert=true;
  stage.classList.remove('open');
  sound?.suspend();
  setTimeout(()=>{
    seal.disabled=false;
    seal.focus({preventScroll:true});
  },matchMedia('(prefers-reduced-motion:reduce)').matches?220:2450);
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
  window.open('https://wa.me/?text='+encodeURIComponent(message),'_blank','noopener');
};
