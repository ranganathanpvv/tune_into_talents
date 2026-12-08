import { initAmbientShruti } from "./audio/ambient-shruti.js";
import { initVisualHarmony } from "./animations/visual-harmony.js";
import { initVoicePlayer } from "./audio/voice-player.js";
import { initMentorGallery } from "./animations/mentor-gallery.js";
import { initSwaraPlayer } from "./audio/swara-player.js";
import { initMobileMenu } from "./navigation.js";
import { initHeroMotion } from "./animations/hero-motion.js";
import { initTuitionCalculator } from "./tuition-calculator.js";

document.addEventListener("DOMContentLoaded", () => {
    for (const init of [initMobileMenu, initVisualHarmony, initHeroMotion, initSwaraPlayer, initMentorGallery, initVoicePlayer, initAmbientShruti, initTuitionCalculator]) {
        try { init(); } catch (error) { console.error(`Tune Into Talent: ${init.name} failed`, error); }
    }
});
