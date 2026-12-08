export const learningMotionSettings = Object.freeze({enabled:true, duration:520, distance:18, threshold:0.18, repeatOnScroll:true});
function initLearningMotion(){
 if(!learningMotionSettings.enabled || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
 const revealed = new WeakSet();
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting){revealed.delete(entry.target); continue;} if(entry.intersectionRatio < learningMotionSettings.threshold || revealed.has(entry.target)) continue; revealed.add(entry.target); if(!learningMotionSettings.repeatOnScroll) observer.unobserve(entry.target); entry.target.animate([{transform:`translateY(${learningMotionSettings.distance}px) rotateX(3deg)`},{transform:'translateY(0) rotateX(0)'}],{duration:learningMotionSettings.duration,easing:'cubic-bezier(.2,.75,.25,1)'});}}, {threshold:[0,learningMotionSettings.threshold]});
 document.querySelectorAll('[data-learning-card]').forEach(card=>observer.observe(card));
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initLearningMotion,{once:true}); else initLearningMotion();
