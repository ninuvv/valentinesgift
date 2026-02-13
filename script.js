const phases = {
    PROPOSAL: 'proposal',
    GALLERY: 'gallery',
    TASK: 'task',
    LETTER: 'letter'
};

// Image configuration
// Note: Using filenames from user's folder
// --- Phase 1: Photos & Data ---

// Slide Data Configuration
const slides = [
    {
        type: 'grid',
        layout: 'grid-3',
        images: ['assets/P1.jpeg', 'assets/P2.jpeg', 'assets/P3.jpeg'],
        caption: "First lovable days... Marriage ❤️"
    },
    {
        type: 'grid',
        layout: 'grid-4', // Using 2x2 for 4 images
        images: ['assets/m1.jpeg', 'assets/m2.jpeg', 'assets/m3.jpeg', 'assets/m5.jpeg'],
        caption: "Beautiful days after marriage ✨"
    },
    {
        type: 'pregnancy',
        // Updated: Descriptive captions instead of names
        items: [
            { src: 'assets/1.jpeg', caption: "Our Little Prince 💙" },
            { src: 'assets/2.jpeg', caption: "Our Sweet Princess 🩷" },
            { src: 'assets/3.jpeg', caption: "Our Precious Angel 👼" },
            { src: 'assets/4.jpeg', caption: "The Big Surprise! 💣🤰" }
        ],
        caption: "Our Pregnancy Journey... 👣"
    },
    {
        type: 'grid',
        layout: 'grid-2',
        images: ['assets/re1.jpeg', 'assets/re2.jpeg'],
        caption: "Always supporting my dreams 💫"
    }
];

let currentSlideIndex = 0;
let currentQuizQuestion = 1;
let viewedSlides = new Set();
const bgMusic = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicToggle');
let musicStarted = false;
let slideshowInterval;

function startMusic() {
    if (!musicStarted) {
        bgMusic.play().then(() => {
            musicStarted = true;
            musicBtn.textContent = "⏸ Pause Music";
        }).catch(e => console.log("Audio play failed (user interaction needed first):", e));
    }
}

function toggleMusic() {
    if (bgMusic.paused) {
        bgMusic.play();
        musicBtn.textContent = "⏸ Pause Music";
        musicStarted = true;
    } else {
        bgMusic.pause();
        musicBtn.textContent = "🎵 Play Music";
    }
}

musicBtn.addEventListener('click', toggleMusic);

// Attempt to play music on ANY click/touch/mousemove
document.body.addEventListener('click', () => { if (!musicStarted) startMusic(); }, { once: true });
document.body.addEventListener('touchstart', () => { if (!musicStarted) startMusic(); }, { once: true });

// Attempt to play on load (may be blocked by browser, but worth a try)
window.addEventListener('load', () => {
    // Small delay to ensure DOM is ready
    setTimeout(startMusic, 500);
});

// --- Phase 1: Proposal ---

const noBtn = document.getElementById('noBtn');
const yesBtn = document.getElementById('yesBtn');

function moveNoButton() {
    startMusic();
    const x = Math.random() * (window.innerWidth - noBtn.offsetWidth - 20);
    const y = Math.random() * (window.innerHeight - noBtn.offsetHeight - 20);
    noBtn.style.position = 'fixed';
    noBtn.style.left = `${Math.max(10, x)}px`;
    noBtn.style.top = `${Math.max(10, y)}px`;
}

noBtn.addEventListener('mouseover', moveNoButton);
noBtn.addEventListener('touchstart', (e) => { e.preventDefault(); moveNoButton(); });
noBtn.addEventListener('click', (e) => { e.preventDefault(); moveNoButton(); });

yesBtn.addEventListener('click', () => {
    startMusic();
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });

    setTimeout(() => {
        switchPhase(phases.PROPOSAL, phases.GALLERY);
        loadGallerySlide(0);
        startSlideshow();
    }, 1500);
});

// --- Phase 2: Gallery ---

function startSlideshow() {
    if (slideshowInterval) clearInterval(slideshowInterval);
    slideshowInterval = setInterval(() => {
        loadGallerySlide(currentSlideIndex + 1);
    }, 6000); // 6 seconds per slide for more reading time
}

function stopSlideshow() {
    if (slideshowInterval) {
        clearInterval(slideshowInterval);
        slideshowInterval = null;
    }
}

function loadGallerySlide(index) {
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;

    currentSlideIndex = index;

    const contentEl = document.getElementById('slideContent');
    const captionEl = document.getElementById('caption');
    const slideData = slides[index];

    // Clear previous content
    contentEl.innerHTML = '';

    // Reset Animation
    contentEl.classList.remove('fade');
    void contentEl.offsetWidth;
    contentEl.classList.add('fade');

    captionEl.textContent = slideData.caption;
    viewedSlides.add(index);

    // Build HTML based on type
    if (slideData.type === 'grid') {
        const gridDiv = document.createElement('div');
        gridDiv.className = `photo-grid ${slideData.layout || 'grid-2'}`;

        slideData.images.forEach(src => {
            const img = document.createElement('img');
            img.src = src;
            gridDiv.appendChild(img);
        });
        contentEl.appendChild(gridDiv);
    }
    else if (slideData.type === 'pregnancy') {
        const pregDiv = document.createElement('div');
        pregDiv.className = 'pregnancy-layout';

        slideData.items.forEach((item) => {
            const container = document.createElement('div');
            container.className = 'preg-container';

            const img = document.createElement('img');
            img.src = item.src;
            img.className = 'preg-img';

            const cap = document.createElement('span');
            cap.className = 'preg-caption';
            cap.textContent = item.caption;

            container.appendChild(img);
            container.appendChild(cap);
            pregDiv.appendChild(container);
        });
        contentEl.appendChild(pregDiv);
    }

    // Auto transition to Phase 3 when all viewed and at end
    if (currentSlideIndex === slides.length - 1) {
        stopSlideshow(); // Stop loop immediately
        setTimeout(() => {
            switchPhase(phases.GALLERY, phases.TASK);
        }, 7000);
    }
}

document.getElementById('prevBtn').addEventListener('click', () => {
    stopSlideshow();
    loadGallerySlide(currentSlideIndex - 1);
});

document.getElementById('nextBtn').addEventListener('click', () => {
    stopSlideshow();
    loadGallerySlide(currentSlideIndex + 1);
});

// --- Phase 3: Task (Quiz) ---

const submitQuizBtn = document.getElementById('submitQuiz');
const quizError = document.getElementById('quiz-error');

// Update Question Text dynamically to match answers requested
// (Ideally this should be in HTML, but doing here for consistency with logic update)
document.querySelector('#q1 p').textContent = "1. What is my favorite color? 💙";
document.querySelector('#q2 p').textContent = "2. What is my BirthDate? (DD/MM) 🎂";
document.querySelector('#q3 p').textContent = "3. What is our Anniversary? (DD/MM) 💑";

submitQuizBtn.addEventListener('click', () => {
    const currentInput = document.getElementById(`a${currentQuizQuestion}`).value.trim().toLowerCase();
    let isCorrect = false;

    if (currentQuizQuestion === 1) {
        // Answer: blue
        if (currentInput.includes('blue')) isCorrect = true;
    } else if (currentQuizQuestion === 2) {
        // Answer: 13/10
        if (currentInput === '13/10') isCorrect = true;
    } else if (currentQuizQuestion === 3) {
        // Answer: 08/05
        if (currentInput === '08/05') isCorrect = true;
    }

    if (isCorrect) {
        quizError.textContent = "";

        if (currentQuizQuestion < 3) {
            document.getElementById(`q${currentQuizQuestion}`).classList.add('hidden');
            currentQuizQuestion++;
            document.getElementById(`q${currentQuizQuestion}`).classList.remove('hidden');
        } else {
            // All done!
            confetti({
                particleCount: 200,
                spread: 100,
                origin: { y: 0.6 },
                colors: ['#ff4d6d', '#ff8fa3', '#ffffff']
            });
            setTimeout(() => {
                switchPhase(phases.TASK, phases.LETTER);
            }, 1000);
        }
    } else {
        quizError.textContent = "Try again, sweetheart! 😉";
    }
});


// --- Phase 4: Letter ---

document.getElementById('restartBtn').addEventListener('click', () => {
    location.reload();
});


// --- Utilities ---

function switchPhase(from, to) {
    document.getElementById(from).classList.remove('active');

    setTimeout(() => {
        document.getElementById(from).classList.add('hidden');
        document.getElementById(to).classList.remove('hidden');

        // Small delay to allow display:block to apply before opacity transition
        setTimeout(() => {
            document.getElementById(to).classList.add('active');
        }, 50);
    }, 500);
}
