export const ambientSettings = Object.freeze({
    enabled: true,
    tonicHz: 207.652349, // G#3; set null to follow swaraSettings.tonicHz
    choices: Object.freeze([
        Object.freeze({ label: "G#", hz: 207.652349, file: "gs.mp3" }),
        Object.freeze({ label: "C", hz: 261.625565, file: "c.mp3" }),
        Object.freeze({ label: "D", hz: 293.664768, file: "d.mp3" })
    ]),
    volume: 0.10,
    fadeIn: 2,
    fadeOut: 1.5,
    pluckInterval: 1.35,
    ratios: Object.freeze([1.5, 1, 1, 0.5]),
});
