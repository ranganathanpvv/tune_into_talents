import { voiceSettings } from './voice-settings.js';
export function initVoicePlayer() {
    const section = document.getElementById('mentor-voice');
    const tracks = voiceSettings.recordings.filter(t => t.enabled && t.file);
    if (!section || !voiceSettings.enabled || !tracks.length) return;
    const audio = section.querySelector('audio'), canvas = section.querySelector('canvas');
    const status = section.querySelector('.voice-status'), choice = section.querySelector('select');
    const ctx = canvas.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let context, analyser, samples, frame = 0, visible = true;
    function draw() {
        if (!ctx) return;
        const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, 1.5);
        if (!w || !h) return;
        if (canvas.width !== Math.round(w*d) || canvas.height !== Math.round(h*d)) { canvas.width = Math.round(w*d); canvas.height = Math.round(h*d); }
        ctx.setTransform(d,0,0,d,0,0); ctx.clearRect(0,0,w,h);
        const live = analyser && !audio.paused && !reduced.matches && voiceSettings.waveform;
        if (live) analyser.getByteTimeDomainData(samples);
        for (let layer=0;layer<3;layer++) {
            ctx.beginPath(); ctx.strokeStyle=['#b99a57','#2d7779','#b99a5766'][layer]; ctx.lineWidth=layer===1?2:1;
            for(let x=0;x<=w;x+=2) {
                const u=x/w, sample=live?(samples[Math.min(samples.length-1,Math.floor(u*samples.length))]-128)/128:0;
                const y=h/2+(layer-1)*5+sample*h*.42*Math.sin(Math.PI*u)*(1-layer*.22);
                if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
            } ctx.stroke();
        }
    }
    function stopFrame(){cancelAnimationFrame(frame);frame=0;draw();}
    function tick(){frame=0;draw();if(!audio.paused && visible && !document.hidden && !reduced.matches && voiceSettings.waveform)frame=requestAnimationFrame(tick);}
    function startFrame(){if(!frame)tick();}
    function prepareGraph(){
        if (!voiceSettings.waveform || reduced.matches || context) return;
        const AC=window.AudioContext||window.webkitAudioContext;
        if(!AC)return;
        try { context=new AC(); analyser=context.createAnalyser(); analyser.fftSize=1024; samples=new Uint8Array(analyser.fftSize); const source=context.createMediaElementSource(audio); source.connect(context.destination); source.connect(analyser); } catch(e){analyser=null;}
    }
    function select(index){
        audio.pause(); const track=tracks[index];
        section.querySelector('.voice-title').textContent=track.title;
        section.querySelector('.voice-description').textContent=track.description||'';
        status.textContent=''; audio.src=section.dataset.staticRoot+track.file.replace(/^\/+/, ''); audio.load(); draw();
    }
    tracks.forEach((t,i)=>{const o=document.createElement('option');o.value=i;o.textContent=t.title;choice.append(o);});
    section.querySelector('.voice-choice-label').hidden=tracks.length<2;
    choice.addEventListener('change',()=>select(Number(choice.value)));
    audio.volume=Math.max(0,Math.min(1,voiceSettings.volume));
    audio.addEventListener('play',()=>{
        document.dispatchEvent(new Event('tune:voice-start'));
        prepareGraph(); if(context)context.resume().catch(()=>{status.textContent='If audio is silent, pause and play again.';});
        startFrame();
    });
    audio.addEventListener('playing',startFrame);
    audio.addEventListener('pause',stopFrame); audio.addEventListener('ended',stopFrame);
    audio.addEventListener('error',()=>{status.textContent='Recording unavailable. Please try again later.';stopFrame();});
    document.addEventListener('tune:swara-start',()=>audio.pause());
    document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();});
    window.addEventListener('pagehide',()=>audio.pause());
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)startFrame();else stopFrame();}).observe(section);
    if('ResizeObserver' in window)new ResizeObserver(draw).observe(canvas);
    reduced.addEventListener?.('change',()=>{stopFrame();startFrame();});
    section.hidden=false; select(0);
}
