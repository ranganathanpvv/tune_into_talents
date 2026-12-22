
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const tracks=[...document.querySelectorAll('.journey-v3 .track')];let ctx,drone,gain,master,pitch=207.652,enabled=false,inside=false;
function audio(){if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);}return ctx.resume();}
function sync(){if(!enabled||document.hidden)clearNotes();const on=enabled&&inside&&!document.hidden;document.querySelectorAll('[data-journey-sound],#mute').forEach(b=>{b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',enabled?'Disable sound':'Enable sound');b.title=enabled?'Disable sound':'Enable sound';if(b.id==='mute')b.textContent=enabled?'Mute sound':'Enable sound';});const status=document.querySelector('#audioStatus');if(status)status.textContent=on?'Shruti playing':enabled?'Sound enabled — plays in Joy of Sound':'Sound is off';if(!ctx)return;const t=ctx.currentTime;master.gain.setTargetAtTime(enabled&&!document.hidden?1:0,t,.025);if(on&&!drone){drone=ctx.createOscillator();drone.type='triangle';gain=ctx.createGain();gain.gain.value=0;drone.connect(gain).connect(master);drone.start();}if(drone){drone.frequency.setTargetAtTime(pitch,t,.08);gain.gain.setTargetAtTime(on?.045:0,t,.08);}}
function clearNotes(){document.querySelectorAll("[data-note].playing").forEach(b=>b.classList.remove("playing"));}
function unlock(){audio().catch(e=>{enabled=false;sync();console.warn('Audio unavailable',e);});}
const clamp=x=>Math.max(0,Math.min(1,x));const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
let frame=0;let riverVisible=false;const river=document.querySelector('.river');const paths=[...river.querySelectorAll('circle')];let phase=0,last=0;
function flow(time){frame=0;if(!riverVisible||document.hidden||reduced)return;phase+=Math.min(40,time-(last||time))*.00045;last=time;paths.forEach((dot,i)=>{let x=((i*137+37)%1000)+Math.sin(phase+i)*18;let y=((i*71+19-phase*(9+i%5))%400+400)%400;dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('opacity',.18+.45*(.5+.5*Math.sin(phase*2+i)));});frame=requestAnimationFrame(flow)}
// V3.5 mentor scroll-sync fix: one visible scene and one consistent scroll
// interval per scene. Native wheel/touch scrolling remains untouched.
function renderEditorial(t, s, sc) {
  const nav = document.querySelector('.navbar-sticky');
  const top = Math.max(0, Math.round(nav ? nav.getBoundingClientRect().height : 80));
  const navValue = top + 'px';
  if (s.style.getPropertyValue('--mentor-nav') !== navValue) {
    s.style.setProperty('--mentor-nav', navValue);
  }
  if (!sc.length) return;

  const progress = s.querySelector('.progress i');
  const counter = s.querySelector('.editorial-count');

  // Reduced-motion uses the existing CSS normal-flow layout; don't pin it.
  if (reduced) {
    t.style.removeProperty('height');
    sc.forEach(el => {
      el.style.visibility = 'visible';
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.classList.add('active');
      el.inert = false;
      el.removeAttribute('aria-hidden');
      const photo = el.querySelector('.editorial-photo');
      const legend = el.querySelector('.mentor-legend');
      const img = photo && photo.querySelector('img');
      if (photo) { photo.style.opacity = '1'; photo.style.transform = 'none'; }
      if (legend) { legend.style.opacity = '1'; legend.style.transform = 'none'; }
      if (img) img.style.transform = 'none';
    });
    if (progress) progress.style.width = '0%';
    if (counter) counter.textContent = '01 / ' + String(sc.length).padStart(2, '0');
    return;
  }

  // The old fixed 390/430svh track compressed all six scenes into a handful
  // of short intervals. Reserve enough native page travel for each scene.
  // offsetHeight follows the actual sticky stage (100svh less the navbar),
  // so mobile browser-toolbar movement doesn't change the scroll timeline.
  const stageHeight = Math.max(1, s.offsetHeight);
  const sceneStep = Math.max(420, Math.round(stageHeight * 0.90));
  const travel = sceneStep * sc.length;
  const trackHeight = (stageHeight + travel) + 'px';
  if (t.style.height !== trackHeight) t.style.height = trackHeight;

  // Use the sticky start (navbar bottom) and sticky end (track bottom).
  // Compute directly from the real scroll position, with no accumulated
  // delta, time-based animation, gesture swallowing or scroll snapping.
  const distance = Math.max(0, Math.min(travel, top - t.getBoundingClientRect().top));
  const p = clamp(distance / travel);
  const position = distance / sceneStep;
  const index = Math.min(sc.length - 1, Math.floor(position));
  const local = clamp(position - index);
  const enter = index === 0 ? 1 : ease(local / 0.20);
  const exit = index === sc.length - 1 ? 0 : ease((local - 0.80) / 0.20);
  const reveal = enter * (1 - exit);
  const direction = (1 - enter) - exit;
  const mobile = innerWidth <= 650;
  const shift = direction * (mobile ? 25 : 48);
  const tilt = direction * 13;
  const depth = 0.84 + 0.16 * reveal;
  const hold = ease((local - 0.20) / 0.60);

  sc.forEach((el, i) => {
    const active = i === index;
    // Exactly one picture/legend pair renders at any scroll position.
    // Update visibility, interaction and the counter from the same index.
    el.style.visibility = active ? 'visible' : 'hidden';
    el.style.opacity = active ? '1' : '0';
    el.style.transform = 'none';
    el.style.zIndex = active ? '2' : '1';
    el.classList.toggle('active', active);
    el.inert = !active;
    el.setAttribute('aria-hidden', String(!active));

    const photo = el.querySelector('.editorial-photo');
    const legend = el.querySelector('.mentor-legend');
    const img = photo && photo.querySelector('img');
    if (!photo || !legend || !img) return;

    if (!active) {
      // Reset hidden scenes so reversing direction never uses stale state.
      photo.style.opacity = '0';
      photo.style.transform = 'none';
      img.style.transform = 'none';
      legend.style.opacity = '0';
      legend.style.transform = 'none';
      return;
    }

    // Retain the existing 3D pan/tilt and photo zoom, but make entry/exit
    // sequential instead of compositing two transparent portrait cards.
    // Maintain legibility even when scrolling pauses mid-transition.
    photo.style.opacity = String(0.42 + 0.58 * reveal);
    photo.style.transform = `translate3d(${mobile ? 0 : shift * 0.45}px,${shift}px,0) rotateY(${tilt}deg) scale(${depth})`;
    img.style.transform = `translateY(${-Math.sin(hold * Math.PI) * 3}px) scale(${1 + Math.sin(hold * Math.PI) * 0.035})`;
    legend.style.opacity = '1';
    legend.style.transform = `translate3d(0,${direction * 15}px,0) rotateX(${-direction * 8}deg) scale(${0.96 + 0.04 * reveal})`;
  });

  if (progress) progress.style.width = p * 100 + '%';
  if (counter) counter.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(sc.length).padStart(2, '0');
}
function render(){const hero=document.querySelector(".hero");const hp=clamp(-hero.getBoundingClientRect().top/hero.offsetHeight);hero.style.setProperty("--hero-drift",hp*85+"px");hero.style.setProperty("--hero-text",hp*28+"px");for(const t of tracks){let r=t.getBoundingClientRect(),s=t.querySelector('.stage'),p=clamp(-r.top/Math.max(1,t.offsetHeight-s.offsetHeight)),sc=[...s.querySelectorAll('.scene')];if(t.id==='mentor'){renderEditorial(t,s,sc);continue;}let v=p*sc.length,k=Math.min(sc.length-1,Math.floor(v)),f=clamp(v-k);let mix=k===sc.length-1?0:ease((f-.57)/.43);let active=mix>=.5?k+1:k;sc.forEach((el,i)=>{let current=i===k,next=i===k+1;let a=current?1-mix:next?mix:0;let y=current?-mix*38:next?(1-mix)*62:0;el.style.zIndex=String(i+1);el.style.opacity=reduced?1:a;el.style.transform=reduced?'none':`translateY(${y}%)`;el.classList.toggle('active',i===active);el.inert=!reduced&&i!==active;let legend=el.querySelector(".mentor-legend");if(legend){const enter=ease(f/.28),leave=k===sc.length-1?0:mix;const reveal=current?enter*(1-leave):next?ease(mix):0;legend.style.opacity=reduced?1:reveal;legend.style.transform=reduced?'none':`perspective(900px) translate3d(0,${current?(1-enter)*42-leave*36:next?(1-mix)*55:0}px,${-55*(1-reveal)}px) rotateX(${(1-reveal)*8}deg)`;el.style.setProperty('--legend-reveal',String(reduced?1:reveal));}let pic=el.querySelector('.portrait');if(pic){let depth=current?mix:next?1-mix:1;pic.style.transform=reduced?'none':`perspective(900px) translateX(${current?-8*depth:8*depth}px) scale(${1.02+.035*(1-depth)})`;pic.style.filter='none';pic.style.opacity=1-depth*.12;}let art=el.querySelector('.art');if(art)art.style.transform=`rotate(${current?-mix*10:next?(1-mix)*10:0}deg)`;el.querySelectorAll('.note-rise text').forEach((n,j)=>{let q=ease((v-i+.32-j*.065)/.72);n.style.opacity=reduced?1:q;n.style.transform=reduced?'none':`translateY(${(1-q)*-65}px) scale(${.65+.35*q})`});});s.querySelector('.progress i').style.width=p*100+'%';if(t.id==='joy'){let blend=ease((v-2.57)/.43);let bg=s.querySelector('.tanpura-bg'),keys=s.querySelector('.keys-bg');bg.style.opacity=1-blend;keys.style.opacity=blend;bg.style.transform=`scale(${1+p*.16}) translateX(${-p*5}%)`;keys.style.transform=`scale(${1.12-p*.08}) translateX(${(1-p)*5}%)`;let now=r.bottom>0&&r.top<innerHeight;if(now!==inside){inside=now;sync()}riverVisible=false;}}}
let queued=false;function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;render()})}}addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);document.addEventListener('visibilitychange',()=>{sync();schedule()});render();document.querySelectorAll('[data-pitch]').forEach(b=>b.onclick=()=>{pitch=+b.dataset.pitch;enabled=true;unlock();document.querySelectorAll('[data-pitch]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.pitch===pitch));sync()});document.querySelectorAll("[data-journey-sound],#mute").forEach(b=>b.onclick=()=>{enabled=!enabled;if(enabled)unlock();sync()});sync();document.querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>{if(!enabled){enabled=true;unlock();sync();}else unlock();let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.frequency.value=pitch*+b.dataset.note;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.12,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g).connect(master);b.classList.remove("playing");void b.offsetWidth;b.classList.add("playing");const token=Symbol();b.noteToken=token;o.onended=()=>{if(b.noteToken===token)b.classList.remove("playing");o.disconnect();g.disconnect();};o.start();o.stop(t+.75)});document.querySelectorAll('.explore').forEach(b=>b.onclick=()=>{let c=b.closest('.card'),open=c.classList.toggle('open');b.textContent=open?'Collapse −':'Explore +';b.setAttribute('aria-expanded',open);c.querySelector('.expand').inert=!open});document.querySelectorAll('.journey-v3 .expand').forEach(x=>x.inert=true);

// Move the existing sparkle nodes, preserving their animation clocks across sections.
const atmosphere=document.createElement('div');atmosphere.id='journeyAtmosphere';atmosphere.setAttribute('aria-hidden','true');const glow=document.createElement('div');glow.className='journey-glow';atmosphere.append(glow);document.querySelector('.journey-v3').prepend(atmosphere);const sharedField=document.querySelector('#joyStage .sparkle-field');atmosphere.append(sharedField);sharedField.querySelectorAll('.sparkle').forEach((n,i)=>n.style.setProperty('--depth',String(.35+(i%5)*.18)));const joyStage=document.querySelector('#joyStage');const mentorTrack=document.querySelector('#mentor');const heroTrack=document.querySelector('.hero');const courseTrack=document.querySelector('#courses');function journey(){const y=scrollY,h=innerHeight;const j=joyStage.getBoundingClientRect();const m=mentorTrack.getBoundingClientRect();const c=courseTrack.getBoundingClientRect();const heroBlend=ease((h-heroTrack.getBoundingClientRect().bottom)/h);const mentorBlend=ease((h-m.top)/h);const calm=ease((h-c.top)/h);const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));const col=mix(mix([250,246,235],[239,235,218],heroBlend),[226,235,223],mentorBlend);atmosphere.style.background=`linear-gradient(150deg,#faf6eb,rgb(${col.join(',')}))`;atmosphere.style.setProperty('--drift',(-35*Math.sin(y/(h*2.8)))+'px');sharedField.style.setProperty('--drift',(-45*Math.sin(y/(h*2.8)))+'px');sharedField.style.opacity=1-calm*.65;sharedField.classList.toggle('running',!document.hidden&&!reduced&&c.bottom>0);glow.style.setProperty('--glow',String(.65+.25*heroBlend-.35*calm));const entry=ease((h-document.querySelector('#joy').getBoundingClientRect().top)/h);const exit=ease((h-m.top)/h);joyStage.style.setProperty('--instrument-opacity',String(entry*(1-exit)));}let journeyQueued=false;function scheduleJourney(){if(!journeyQueued){journeyQueued=true;requestAnimationFrame(()=>{journeyQueued=false;journey()})}}addEventListener('scroll',scheduleJourney,{passive:true});addEventListener('resize',scheduleJourney);document.addEventListener('visibilitychange',scheduleJourney);journey();

const joyWaves=joyStage.querySelector('.joy-wave-layer');
function updateJoyWaves(){const h=innerHeight;const r=document.querySelector('#joy').getBoundingClientRect();const entry=ease((h-r.top)/h);const exit=ease((h-mentorTrack.getBoundingClientRect().top)/h);const strength=entry*(1-exit);joyStage.style.setProperty('--joy-wave-opacity',String(strength));joyWaves.classList.toggle('running',strength>.001&&!document.hidden&&!reduced);}
let waveQueued=false;function scheduleJoyWaves(){if(!waveQueued){waveQueued=true;requestAnimationFrame(()=>{waveQueued=false;updateJoyWaves()})}}addEventListener('scroll',scheduleJoyWaves,{passive:true});addEventListener('resize',scheduleJoyWaves);document.addEventListener('visibilitychange',scheduleJoyWaves);updateJoyWaves();

// Stop the drone when another recording plays.
document.addEventListener("play",e=>{if(e.target instanceof HTMLMediaElement){enabled=false;sync();}},true);

// V3.3: independent, visibility-aware class photo carousels.
document.querySelectorAll('#formats .slides').forEach((el)=>{
 const slides=[...el.querySelectorAll('.slide')], dots=[...el.querySelectorAll('[data-slide-index]')];
 let index=0, visible=false, paused=matchMedia('(prefers-reduced-motion: reduce)').matches, hovering=false, timer;
 function show(i){index=(i+slides.length)%slides.length;slides.forEach((s,j)=>{s.classList.toggle('off',j!==index);s.setAttribute('aria-hidden',String(j!==index));});dots.forEach((d,j)=>d.setAttribute('aria-pressed',String(j===index)));el.querySelector('.mode').textContent=index?'Offline':'Online';}
 function schedule(){clearTimeout(timer);if(visible&&!paused&&!hovering&&!document.hidden)timer=setTimeout(()=>{show(index+1);schedule()},4500);}
 function manual(i){show(i);paused=true;schedule();}

 el.querySelector('[data-slide-prev]').onclick=()=>manual(index-1);el.querySelector('[data-slide-next]').onclick=()=>manual(index+1);dots.forEach((d,j)=>d.onclick=()=>manual(j));
 el.addEventListener('mouseenter',()=>{hovering=true;schedule()});el.addEventListener('mouseleave',()=>{hovering=false;schedule()});el.addEventListener('focusin',()=>{hovering=true;schedule()});el.addEventListener('focusout',e=>{if(!el.contains(e.relatedTarget)){hovering=false;schedule()}});
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible)paused=reduced;schedule()},{threshold:.35}).observe(el);else visible=true;
 document.addEventListener('visibilitychange',schedule);show(0);schedule();
});
