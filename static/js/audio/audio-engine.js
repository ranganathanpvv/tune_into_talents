export function createAudioEngine(settings) {
    let context, current, generation = 0;
    function stop() {
        generation++;
        if (current) { current(); current = null; }
    }
    async function play(index) {
        stop();
        const ticket = generation;
        if (settings.source === 'recorded') {
            const url = settings.recordings[index];
            if (!url) throw new Error('Recording unavailable');
            const audio = new Audio(url);
            audio.volume = settings.volume;
            current = () => audio.pause();
            await audio.play();
            return;
        }
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) throw new Error('Audio unsupported');
        context ||= new AudioContext();
        await context.resume();
        if (ticket !== generation) return;
        const oscillator = context.createOscillator(), gain = context.createGain();
        const now = context.currentTime, end = now + settings.durationSeconds;
        oscillator.type = 'sine';
        oscillator.frequency.value = settings.tonicHz * settings.ratios[index];
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(settings.volume, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, end);
        oscillator.connect(gain); gain.connect(context.destination);
        oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
        oscillator.start(now); oscillator.stop(end + 0.02);
        current = () => { try { oscillator.stop(); } catch (_) {} };
    }
    return { play, stop };
}
