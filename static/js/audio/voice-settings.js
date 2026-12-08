export const voiceSettings = Object.freeze({
    enabled: true,
    volume: 0.65,
    waveform: true,
    recordings: Object.freeze([
        { file: 'audio/mentor/introduction.mp3', title: 'A musical moment with Vaishali', description: 'A short vocal performance by your mentor.', enabled: false },
        // ,
        // {
        //     file: 'audio/mentor/voice-training.mp3',
        //     title: 'Discover your voice',
        //     description: 'A short vocal training demonstration.',
        //     enabled: true
        // }
    ])
});
