// Paths are relative to static/. Enable additional photos after copying them there.
export const mentorSettings = Object.freeze({
    enabled: true,
    spread: 0.24,
    rotation: 13,
    perspectiveRotation: 24,
    swipeThreshold: 35,
    photos: Object.freeze([
        // { file: 'tutor-pic.jpg', alt: 'Vaishali Sridharan', position: '50% 40%', enabled: true },
        // { file: 'images/mentor/singing.webp', alt: 'Vaishali singing', position: '50% 40%', enabled: false },
        // { file: 'images/mentor/studio.webp', alt: 'Vaishali in the studio', position: '50% 40%', enabled: false },
        // { file: 'images/mentor/outdoor.webp', alt: 'Vaishali outdoors', position: '50% 40%', enabled: false },
        // { file: 'images/mentor/performance.webp', alt: 'Vaishali performing', position: '50% 40%', enabled: false }

        { file: 'tutor-pic.jpg', alt: 'Vaishali Sridharan', position: '50% 40%', enabled: true },
        { file: 'tutor-pic.jpg', alt: 'Vaishali singing', position: '50% 40%', enabled: true },
        { file: 'tutor-pic.jpg', alt: 'Vaishali in the studio', position: '50% 40%', enabled: true },
        { file: 'tutor-pic.jpg', alt: 'Vaishali outdoors', position: '50% 40%', enabled: true },
        { file: 'tutor-pic.jpg', alt: 'Vaishali performing', position: '50% 40%', enabled: true }

    ])
});
