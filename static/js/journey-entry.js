import {initMobileMenu} from './navigation.js';
import {initTuitionCalculator} from './tuition-calculator.js';
import {initVoicePlayer} from './audio/voice-player.js';
import {initVisualHarmony} from './animations/visual-harmony.js';
document.addEventListener('DOMContentLoaded',()=>{for(const fn of [initMobileMenu,initTuitionCalculator,initVoicePlayer]){try{fn()}catch(e){console.error(e)}} const nav=document.querySelector('.navbar-sticky'); const update=()=>nav?.classList.toggle('harmony-scrolled',scrollY>12); addEventListener('scroll',update,{passive:true});update();});
