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
// The pull starts at waist height. The heavier hem follows the upper folds.
const panels = [...stage.querySelectorAll('.curtain')];

const curtainDuration = 3400;
const sealDelay = 520;

function drawCurtain(panel, closing) {
  const right = panel.classList.contains('right');
  const folds = document.createElement('div');
  const silk = 'linear-gradient(90deg, #12000699, #42001022 26%, #ff97782e 42%, transparent 62%, #0c0000aa 92%, #12000699)';
  Object.assign(folds.style, {
    position:'absolute', inset:0, opacity:0,
    backgroundImage:silk, backgroundSize:'9% 100%'
  });
  panel.append(folds);
  const frames = [];
  const shading = [];
  const direction = right ? 1 : -1;
  for(let step=0; step<=60; step++){
    const t = step/60;
    const pull = (1-Math.cos(Math.PI*t))/2;
    const tension = Math.sin(Math.PI*pull);
    const width = 1-.975*pull + .30*tension;
    const shift = 15*tension;
    const edge = [];
    for(let row=0; row<=32; row++){
      const y = row/32;
      const gather = Math.sin(Math.PI*y);
      const drag = -(3*(1-y) + 10*gather)*tension;
      const ripple = 1.25*tension*y*Math.sin(8*y-7*t);
      const extent = 50 + drag + ripple;
      edge.push((right ? 100-extent : extent)+'% '+(100*y)+'%');
    }
    const wall = right ? 100 : 0;
    frames.push({
      transform:'translateX('+direction*shift+'%) scaleX('+width+')',
      clipPath:'polygon('+wall+'% 0%, '+edge.join(', ')+', '+wall+'% 100%)'
    });
    shading.push({opacity:tension, backgroundPosition:direction*pull*21+'% 0%'});
  }
  const timing = {
    duration:curtainDuration,
    delay:closing ? 0 : sealDelay,
    direction:closing ? 'reverse' : 'normal',
    fill:'backwards'
  };
  folds.animate(shading,timing);
  const sweep = panel.animate(frames,timing);
  return sweep.finished.finally(()=>folds.remove());
}

async function openInvitation(){
  seal.disabled=true;
  stage.classList.add('open');
  startNocturne();
  await Promise.allSettled(panels.map(panel=>drawCurtain(panel,false)));
  details.inert=false;
  closeButton.focus({preventScroll:true});
}
seal.onclick=openInvitation;
closeButton.onclick=async ()=>{
  details.inert=true;
  stage.classList.replace('open','closing');
  sound?.suspend();
  await Promise.allSettled(panels.map(panel=>drawCurtain(panel,true)));
  stage.classList.remove('closing');
  const stamp = seal.animate([
    {opacity:0,transform:'translateY(-2.5cqw) scale(1.09)'},
    {opacity:1,transform:'translateY(0) scale(1)'}
  ],{duration:720,delay:180,easing:'ease-out',fill:'backwards'});
  await stamp.finished.catch(()=>{});
  seal.disabled=false;
  seal.focus({preventScroll:true});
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
