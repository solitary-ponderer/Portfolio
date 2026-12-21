
document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       01 / SECTION PROGRESS
    ===================================== */

    const progressTrack = document.querySelector(".progress-track");
    const progressFill = document.querySelector(".progress-fill");
    const progressMarker = document.querySelector(".progress-marker");

    const progressItems = [
        ...document.querySelectorAll(".progress-numbers a")
    ];

    const sections = progressItems
        .map(item => {
            const target = document.querySelector(
                item.getAttribute("href")
            );

            return target ? {
                element: target,
                item
            } : null;
        })
        .filter(Boolean);

    if (
        progressTrack &&
        progressFill &&
        progressMarker &&
        sections.length
    ) {

        let activeIndex = -1;
        let progressTicking = false;

        function updateSectionProgress() {

            const activationPoint = window.innerHeight * 0.4;
            let newIndex = 0;

            sections.forEach((section, index) => {

                if (
                    section.element.getBoundingClientRect().top
                    <= activationPoint
                ) {
                    newIndex = index;
                }

            });

            if (newIndex === activeIndex) return;

            activeIndex = newIndex;

            const progress = sections.length > 1
                ? activeIndex / (sections.length - 1)
                : 0;

            // Align square marker with the active number.

            const activeItem = progressItems[activeIndex];

            if (activeItem) {

                const trackRect =
                    progressTrack.getBoundingClientRect();

                const itemRect =
                    activeItem.getBoundingClientRect();

                const itemCenter =
                    itemRect.top + itemRect.height / 2;

                const markerTop =
                    itemCenter -
                    trackRect.top -
                    progressMarker.offsetHeight / 2;

                progressMarker.style.top =
                    `${markerTop}px`;

            }

            // Update progress fill.

            progressFill.style.height =
                `${progress * 100}%`;

            // Update active number.

            progressItems.forEach((item, index) => {

                item.classList.toggle(
                    "active",
                    index === activeIndex
                );

            });

        }

        function handleProgressScroll() {

            if (progressTicking) return;

            progressTicking = true;

            requestAnimationFrame(() => {

                updateSectionProgress();

                progressTicking = false;

            });

        }

        window.addEventListener(
            "scroll",
            handleProgressScroll,
            { passive: true }
        );

        window.addEventListener(
            "resize",
            handleProgressScroll
        );

        window.addEventListener(
            "load",
            handleProgressScroll
        );

        updateSectionProgress();

    }


    /* =====================================
       02 / GENERATE 3D DNA STRUCTURE
    ===================================== */

    const dnaHelix = document.querySelector("#dnaHelix");
    const dnaStrandA = document.querySelector(".dna-strand-a");
    const dnaStrandB = document.querySelector(".dna-strand-b");
    const dnaRungs = document.querySelector("#dnaRungs");

    if (
        dnaHelix &&
        dnaStrandA &&
        dnaStrandB &&
        dnaRungs
    ) {

        if (!dnaHelix.dataset.generated) {

            dnaHelix.dataset.generated = "true";

            const turns = 4;
            const segmentsPerTurn = 24;
            const totalSegments = turns * segmentsPerTurn;

            const radius = 65;
            const helixHeight = 900;
            const rungSpacing = 3;

            for (let i = 0; i <= totalSegments; i++) {

                const position = i / totalSegments;
                const angle = position * turns * Math.PI * 2;
                const y = (position - 0.5) * helixHeight;

                const xA = Math.cos(angle) * radius;
                const zA = Math.sin(angle) * radius;

                const xB = Math.cos(angle + Math.PI) * radius;
                const zB = Math.sin(angle + Math.PI) * radius;

                const segmentA = document.createElement("span");
                const segmentB = document.createElement("span");

                segmentA.className = "dna-segment";
                segmentB.className = "dna-segment";

                segmentA.style.transform =
                    `translate3d(${xA}px, ${y}px, ${zA}px)`;

                segmentB.style.transform =
                    `translate3d(${xB}px, ${y}px, ${zB}px)`;

                dnaStrandA.appendChild(segmentA);
                dnaStrandB.appendChild(segmentB);

                if (i % rungSpacing === 0) {

                    const rung = document.createElement("div");
                    rung.className = "dna-rung";

                    const deltaX = xB - xA;
                    const deltaZ = zB - zA;

                    const length = Math.sqrt(
                        deltaX * deltaX + deltaZ * deltaZ
                    );

                    const rungAngle = Math.atan2(
                        deltaZ,
                        deltaX
                    ) * (180 / Math.PI);

                    rung.style.width = `${length}px`;

                    rung.style.transform =
                        `translate3d(${xA}px, ${y}px, ${zA}px)
                         rotateY(${-rungAngle}deg)`;

                    dnaRungs.appendChild(rung);

                }

            }

        }

    }


    /* =====================================
       03 / GALLERY SCROLL ANIMATION
    ===================================== */

    const gallerySection = document.querySelector("#gallery");

    const galleryStage =
        gallerySection?.querySelector(".gallery-stage");

    const galleryDNA =
        gallerySection?.querySelector("#dnaHelix");

    const galleryCards = [
        ...(gallerySection?.querySelectorAll(".gallery-image-card") || [])
    ];

    const galleryCurrent =
        document.querySelector("#galleryCurrent");

    if (
        gallerySection &&
        galleryStage &&
        galleryDNA &&
        galleryCards.length
    ) {

        const totalImages = galleryCards.length;
        const visibleSlots = 4;

        const totalSteps =
            Math.max(1, totalImages - visibleSlots);

        const rotationPerStep = 1440;

        let galleryTicking = false;

        function updateGalleryScroll() {

            const rect = gallerySection.getBoundingClientRect();

            const scrollableDistance =
                gallerySection.offsetHeight - window.innerHeight;

            if (scrollableDistance <= 0) return;

            const travelled = Math.min(
                Math.max(-rect.top, 0),
                scrollableDistance
            );

            const progress =
                (travelled / scrollableDistance) * totalSteps;

            // Rotate DNA.

            const dnaRotation =
                progress * rotationPerStep;

            galleryDNA.style.setProperty(
                "--dna-angle",
                `${dnaRotation}deg`
            );

            // Position four image frames.

            const galleryVisual =
                gallerySection.querySelector(".gallery-visual");

            const trackHeight = galleryVisual
                ? galleryVisual.clientHeight
                : galleryStage.clientHeight;

            const slotHeight =
                trackHeight / visibleSlots;

            galleryCards.forEach((card, index) => {

                const distance = index - progress;

                const verticalPosition =
                    (distance + 0.5) * slotHeight;

                card.style.top =
                    `${verticalPosition}px`;

                let opacity = 1;

                if (distance < 0) {
                    opacity = Math.max(0, 1 + distance);
                }

                if (distance > visibleSlots - 1) {

                    opacity = Math.max(
                        0,
                        visibleSlots - distance
                    );

                }

                card.style.opacity =
                    Math.min(1, opacity).toFixed(3);

                card.style.visibility =
                    opacity > 0.01 ? "visible" : "hidden";

                card.style.transform =
                    "translate3d(0, -50%, 0)";

            });

            // Gallery counter.

            const currentPhoto =
                travelled >= scrollableDistance - 1
                    ? totalImages
                    : Math.min(
                        Math.round(progress) + visibleSlots,
                        totalImages
                    );

            if (galleryCurrent) {

                galleryCurrent.textContent =
                    String(currentPhoto).padStart(2, "0");

            }

        }

        function requestGalleryUpdate() {

            if (galleryTicking) return;

            galleryTicking = true;

            requestAnimationFrame(() => {

                updateGalleryScroll();

                galleryTicking = false;

            });

        }

        window.addEventListener(
            "scroll",
            requestGalleryUpdate,
            { passive: true }
        );

        window.addEventListener(
            "resize",
            requestGalleryUpdate
        );

        window.addEventListener(
            "load",
            requestGalleryUpdate
        );

        updateGalleryScroll();

    }


    /* =====================================
       04 / HERO SCRAMBLE DECODE
    ===================================== */

    function startHeroScramble() {

        const elements =
            document.querySelectorAll(".scramble-text");

        const characters =
            "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@";

        elements.forEach((element, wordIndex) => {

            if (
                element.dataset.scrambleStarted === "true"
            ) return;

            element.dataset.scrambleStarted = "true";

            const originalText = element.textContent.trim();
            const letters = originalText.split("");

            const duration = 1000;
            const delay = wordIndex * 300;
            const frameInterval = 65;

            element.innerHTML = letters.map(() =>
                `<span class="decode-letter"></span>`
            ).join("");

            const letterSpans =
                element.querySelectorAll(".decode-letter");

            let startTime = null;
            let lastFrame = 0;

            function animate(timestamp) {

                if (!startTime) startTime = timestamp;

                const elapsed = timestamp - startTime;

                if (elapsed < delay) {

                    requestAnimationFrame(animate);
                    return;

                }

                const progress = Math.min(
                    (elapsed - delay) / duration,
                    1
                );

                const resolvedCount =
                    Math.floor(progress * letters.length);

                if (
                    timestamp - lastFrame >= frameInterval ||
                    progress === 1
                ) {

                    lastFrame = timestamp;

                    letterSpans.forEach((span, index) => {

                        if (
                            index < resolvedCount ||
                            progress === 1
                        ) {

                            span.textContent = letters[index];
                            span.classList.add("decoded");

                        } else {

                            span.textContent =
                                characters[
                                    Math.floor(
                                        Math.random() *
                                        characters.length
                                    )
                                ];

                            span.classList.remove("decoded");

                        }

                    });

                }

                if (progress < 1) {

                    requestAnimationFrame(animate);

                } else {

                    letterSpans.forEach((span, index) => {

                        span.textContent = letters[index];
                        span.classList.add("decoded");

                    });

                }

            }

            requestAnimationFrame(animate);

        });

    }


    /* =====================================
       05 / GEEK CORNER INTERACTIONS
    ===================================== */


    /* =====================================
       CURRENT OBSESSIONS CAROUSEL
    ===================================== */

    const obsessionItems = [
        ...document.querySelectorAll(".obsession-item")
    ];

    const obsessionDots = [
        ...document.querySelectorAll(".obsession-dot")
    ];

    const obsessionPrev =
        document.getElementById("obsessionPrev");

    const obsessionNext =
        document.getElementById("obsessionNext");

    let activeObsession = 0;

    function updateObsessionCarousel() {

        obsessionItems.forEach((item, index) => {

            item.classList.toggle(
                "active",
                index === activeObsession
            );

        });

        obsessionDots.forEach((dot, index) => {

            dot.classList.toggle(
                "active",
                index === activeObsession
            );

        });

    }

    function changeObsession(direction) {

        if (!obsessionItems.length) return;

        activeObsession =
            (
                activeObsession +
                direction +
                obsessionItems.length
            ) % obsessionItems.length;

        updateObsessionCarousel();

    }

    obsessionPrev?.addEventListener("click", () => {
        changeObsession(-1);
    });

    obsessionNext?.addEventListener("click", () => {
        changeObsession(1);
    });


    /* =====================================
       RANDOM FACTS
    ===================================== */

    const geekFacts = [
        "I can spend hours perfecting the smallest details of a user interface.",
        "I enjoy turning random ideas into projects I can actually build.",
        "My curiosity about how games work helped get me interested in technology.",
        "I enjoy photography because it makes ordinary moments worth noticing.",
        "I write lyrics and sometimes turn poems into songs.",
        "I like experimenting with both software and electronics.",
        "Pixel art and retro game aesthetics have a special place in my heart.",
        "I can go from debugging code to writing something creative in the same evening.",
        "I enjoy learning how things work, even when I have no immediate use for them.",
        "A good project idea can keep me thinking about it for days.",
        "My OCD makes sure every file and everything in my room is symmetrically arranged.",
        "Say sports and you'll find me on the ground, ready for anything.",
        "I'm a VERY fast learner. Give me a little time and I'll figure it out.",
        "It took me just 3 months to reach 1.5K Elo in chess.",
        "I have a 10-year-old Minecraft world. Still playing, still haven't defeated the Ender Dragon. >.<",
        "Photography runs in my blood. Genuinely, like father, like son.",
        "Despite my online behaviour, I'm actually a pretty silent guy.",
        "I'm a literature enthusiast who loves writing poems and little things.",
        "I'd choose nature over city life any day. I travel for the landscapes.",
        "Professional larper, by the way."
    ];

    const randomFactText =
        document.getElementById("randomFactText");

    const randomFactButton =
        document.getElementById("randomFactButton");

    let previousFactIndex = -1;

    randomFactButton?.addEventListener("click", () => {

        if (!randomFactText || !geekFacts.length) return;

        let nextFactIndex;

        // Avoid showing the same fact twice consecutively.

        do {

            nextFactIndex = Math.floor(
                Math.random() * geekFacts.length
            );

        } while (
            geekFacts.length > 1 &&
            nextFactIndex === previousFactIndex
        );

        previousFactIndex = nextFactIndex;

        randomFactText.classList.add("is-changing");

        setTimeout(() => {

            randomFactText.textContent =
                geekFacts[nextFactIndex];

            randomFactText.classList.remove("is-changing");

        }, 140);

    });


    /* =====================================
       ACHIEVEMENT CHECKBOXES
    ===================================== */

    const achievementItems = [
        ...document.querySelectorAll(".achievement-item")
    ];

    achievementItems.forEach(item => {

        const checkbox =
            item.querySelector("input[type='checkbox']");

        if (!checkbox) return;

        const updateAchievement = () => {

            item.classList.toggle(
                "completed",
                checkbox.checked
            );

        };

        checkbox.addEventListener(
            "change",
            updateAchievement
        );

        updateAchievement();

    });


    /* =====================================
       06 / FOOTER INTERACTIONS
    ===================================== */

    const backToTopButton =
        document.getElementById("backToTop");

    backToTopButton?.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    /* =====================================
       07 / PORTFOLIO INTRO EXPERIENCE
    ===================================== */

    const intro =
        document.getElementById("introScreen");

    const loadingBar =
        document.getElementById("loadingBar");

    const loadingPercentage =
        document.getElementById("loadingPercentage");

    const loadingMessage =
        document.getElementById("loadingMessage");

    // Fallback if intro screen is absent.

    if (
        !intro ||
        !loadingBar ||
        !loadingPercentage ||
        !loadingMessage
    ) {

        startHeroScramble();
        return;

    }

    document.body.classList.add("intro-active");


    // Loading messages.

    const messages = [
        "GENERATING TERRAIN...",
        "CRAFTING EXPERIENCE...",
        "LOADING ASSETS...",
        "BUILDING PORTFOLIO...",
        "PREPARING YOUR WORLD..."
    ];

    let messageIndex = 0;
    let progress = 5;

    const messageInterval = setInterval(() => {

        messageIndex =
            (messageIndex + 1) % messages.length;

        loadingMessage.textContent =
            messages[messageIndex];

    }, 550);


    // Progress bar control.

    function updateProgress(value) {

        progress = Math.min(
            100,
            Math.max(progress, value)
        );

        loadingBar.style.width = `${progress}%`;

        loadingPercentage.textContent =
            `${Math.floor(progress)}%`;

    }

    updateProgress(5);


    // Track page readiness.

    const images = [...document.images];

    const imagePromises = images.map(image => {

        if (image.complete) {
            return Promise.resolve();
        }

        return new Promise(resolve => {

            image.addEventListener(
                "load",
                resolve,
                { once: true }
            );

            image.addEventListener(
                "error",
                resolve,
                { once: true }
            );

        });

    });

    const allImagesLoaded =
        Promise.all(imagePromises);

    const pageReady = new Promise(resolve => {

        if (document.readyState === "complete") {

            resolve();

        } else {

            window.addEventListener(
                "load",
                resolve,
                { once: true }
            );

        }

    });


    // Loading progression.

    let simulatedProgress = 5;

    const progressInterval = setInterval(() => {

        if (simulatedProgress < 90) {

            simulatedProgress +=
                simulatedProgress < 65 ? 1.3 : 0.65;

            simulatedProgress =
                Math.min(simulatedProgress, 90);

            updateProgress(simulatedProgress);

        }

    }, 70);

    const minimumDisplayTime = new Promise(resolve => {
        setTimeout(resolve, 2500);
    });


    // Intro sequence.

    Promise.all([
        allImagesLoaded,
        pageReady,
        minimumDisplayTime
    ]).then(() => {

        clearInterval(progressInterval);
        clearInterval(messageInterval);

        loadingMessage.textContent =
            "YOUR WORLD IS READY.";

        let finalProgress = Math.max(progress, 90);

        const finalInterval = setInterval(() => {

            finalProgress += 3;
            updateProgress(finalProgress);

            if (finalProgress >= 100) {

                clearInterval(finalInterval);
                updateProgress(100);

                // Stage 1: Loading complete.

                setTimeout(() => {

                    // Stage 2: Brand reveal.

                    intro.classList.add("is-branding");

                    setTimeout(() => {

                        // Stage 3: Homepage reveal.

                        document.body.classList.add(
                            "site-revealing"
                        );

                        intro.classList.add("intro-exit");

                        document.body.classList.remove(
                            "intro-active"
                        );

                        startHeroScramble();

                        setTimeout(() => {

                            intro.remove();

                            document.body.classList.remove(
                                "site-revealing"
                            );

                        }, 1000);

                    }, 1200);

                }, 250);

            }

        }, 35);

    });

});
// RESET SCROLL POSITION ON PAGE LOAD
if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

window.addEventListener("load", () => {
    window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant"
    });
});