const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const links = $$('#nav a');
const sections = links.map(link => $(link.hash));

function closeMenu() {
  $('#nav').classList.remove('open');
  $('#menu').setAttribute('aria-expanded', 'false');
}
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
document.addEventListener('click', e => {
  if (!e.target.closest('#menu')) closeMenu();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
    closeMenu();
    $('#menu').focus();
  }
});

function highlight() {
  let index = sections.findLastIndex(section => section.getBoundingClientRect().top <= 125);
  if (scrollY + innerHeight >= root.scrollHeight - 2) index = links.length - 1;
  links.forEach((link,i) => {
    link.classList.toggle('active',index === i);
    if (index === i) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll',highlight,{passive:true});
addEventListener('resize',highlight);
function updateLabels() {
  const en = root.lang === 'en';
  const paused = root.classList.contains('paused');
  const light = root.classList.contains('light');
  $('#motion').setAttribute('aria-label', paused ? (en?'Play animation':'播放动画') : (en?'Pause animation':'暂停动画'));
  $('#theme').setAttribute('aria-label', light ? (en?'Dark theme':'深色模式') : (en?'Light theme':'浅色模式'));
  $('#menu').setAttribute('aria-label',en?'Menu':'导航');
  document.title = en ? 'Jiawei Tao · 陶佳伟 | NJUST' : '陶佳伟 · Jiawei Tao | 南京理工大学';
  highlight();
}
function save() {
  try {
    localStorage.setItem('tao-prefs', JSON.stringify([root.lang,root.classList.contains('light')]));
  } catch {}
  updateLabels();
}
try {
  const [lang,light] = JSON.parse(localStorage.getItem('tao-prefs') || '[]');
  if (lang === 'en') root.lang='en';
  root.classList.toggle('light',!!light);
} catch {}
root.classList.toggle('paused',matchMedia('(prefers-reduced-motion: reduce)').matches);
$('#lang').onclick = () => {
  const current = $('.active');
  const anchor = current && $(current.hash);
  const y = anchor?.getBoundingClientRect().top;
  root.lang = root.lang === 'en' ? 'zh-CN' : 'en';
  if(anchor) scrollBy({top:anchor.getBoundingClientRect().top-y,behavior:'instant'});
  save();
};
$('#theme').onclick = () => {root.classList.toggle('light'); save()};
$('#motion').onclick = () => {root.classList.toggle('paused');updateLabels()};
for(const button of $$('.tabs button')) button.onclick = () => {
  const type = button.dataset.type;
  for(const other of $$('.tabs button')) other.setAttribute('aria-pressed',other === button);
  for(const paper of $$('.paper')) paper.hidden = type !== 'all' && paper.dataset.cat !== type;
  highlight();
};
updateLabels();

// Preserve bookmarks from the previous homepage.
function legacyAnchor() {
  const redirect = new Map([['#bio','#home'],['#awards','#honors'],['#interests','#projects'],['#news','#publications']]);
  const target = redirect.get(location.hash);
  if (target) $(target).scrollIntoView({behavior:'instant'});
}
addEventListener('hashchange',legacyAnchor);
legacyAnchor();

// Decorative signal plots, independent of experimental data.
function plot(canvas,i) {
  const c = canvas.getContext('2d');
  const color = ['#23caff','#9674ff','#46edc0','#ffad5f','#6daaff','#b088ff','#4dd6ef','#56b3ff','#7aeabc','#e699ff'][i];
  const grad = c.createLinearGradient(0,0,420,310);
  grad.addColorStop(0,color+'44');grad.addColorStop(1,'#070f23');
  c.fillStyle=grad;c.fillRect(0,0,460,310);
  c.strokeStyle=color+'30';
  c.beginPath();
  for(let x=10;x<460;x+=30){c.moveTo(x,0);c.lineTo(x,310);c.moveTo(0,x);c.lineTo(460,x)}
  c.stroke();
  c.globalCompositeOperation='lighter';
  c.lineWidth=1.3;
  const {sin,cos,exp,hypot,PI} = Math;
  for(let n=0;n<54;n++) {
    c.strokeStyle=color+(n%6===0?'bc':'52');
    c.beginPath();
    for(let x=-250;x<=250;x+=2){
      const k=n-27,t=x/100,r=hypot(x,k*4);
      let u=x+225, v=150;
      switch(i){
        case 0: v+= k*3.4 - 119*exp(-((t-k*.015)**2)*2)*cos(t*4+k*.049) + 21*sin(t*4+k*.1);break;
        case 1: case 5:
          u=230+(n*3+24)*cos(t*PI)*(1+.19*sin(t*PI*(i+2)+k*.08));
          v+= (n*2+16)*sin(t*PI+.35*sin(k*.06));break;
        case 2: case 6: v+=k*4+55*sin(t*2+k*.08)*cos(t*2.7+i+k*.1);break;
        case 3: case 7: v+=k*3.5 + 74*sin(r*.049+i)*exp(-r*.006);break;
        case 9: v+=k*3.25+70*cos(3*t+k*.08)*exp(-t*t*.24)+22*sin(7*t+k*.21);break;
        case 4: case 8: v+=k*3+65*sin(t*3.6+i+k*.12)*exp(-t*t*.45);break;
      }
      c.lineTo(u,v);
      if((i===1||i===5)&&t>-.5) break;
    }
    c.stroke();
  }
}
$$('.cover canvas').forEach((canvas, i) => {
  const design = canvas.closest('.cover').className.match(/\bc(\d+)\b/);
  plot(canvas, design ? Number(design[1]) : i % 10);
});
