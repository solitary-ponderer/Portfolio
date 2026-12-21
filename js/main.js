
document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       01 / SECTION PROGRESS
    ===================================== */

    const progressTrack = document.querySelector(".progress-track");
    const progressFill = document.querySelector(".progress-fill");
    const progressMarker = document.querySelector(".progress-marker");

    const progressItems = [
        ...document.querySelectorAll(".progress-numbers > *")
    ];

    const sections = progressItems
        .filter(item => item.matches("a"))
        .map(item => ({
            element: document.querySelector(item.getAttribute("href")),
            item
        }))
        .filter(section => section.element);

    if (progressTrack && progressFill && progressMarker) {

        let activeIndex = -1;
        let progressTicking = false;

        function updateSectionProgress() {

            const activationPoint = window.innerHeight * 0.4;
            let newIndex = 0;

            sections.forEach((section, index) => {

                const sectionTop =
                    section.element.getBoundingClientRect().top;

                if (sectionTop <= activationPoint) {
                    newIndex = index;
                }

            });

            if (newIndex === activeIndex) return;

            activeIndex = newIndex;

            const totalMarkers = progressItems.length;

            const progress = totalMarkers > 1
                ? activeIndex / (totalMarkers - 1)
                : 0;

            const trackHeight = progressTrack.clientHeight;

            progressMarker.style.top =
                `${progress * trackHeight}px`;

            progressFill.style.height =
                `${progress * 100}%`;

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

        window.addEventListener("resize", handleProgressScroll);

        updateSectionProgress();

    }


    /* =====================================
       02 / GENERATE 3D DNA STRUCTURE
    ===================================== */

    const dnaHelix = document.querySelector("#dnaHelix");

    const dnaStrandA = document.querySelector(".dna-strand-a");
    const dnaStrandB = document.querySelector(".dna-strand-b");

    const dnaRungs = document.querySelector("#dnaRungs");

    if (dnaHelix && dnaStrandA && dnaStrandB && dnaRungs) {

        const turns = 4;
        const segmentsPerTurn = 24;

        const totalSegments = turns * segmentsPerTurn;

        const radius = 65;
        const helixHeight = 900;
        const rungSpacing = 3;

        for (let i = 0; i <= totalSegments; i++) {

            const position = i / totalSegments;

            const angle =
                position * turns * Math.PI * 2;

            const y =
                (position - 0.5) * helixHeight;

            // First strand coordinates.

            const xA = Math.cos(angle) * radius;
            const zA = Math.sin(angle) * radius;

            // Second strand coordinates.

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


            // Connecting rungs.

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


        /* =================================
           UPDATE GALLERY POSITIONS
        ================================= */

        function updateGalleryScroll() {

            const rect =
                gallerySection.getBoundingClientRect();

            const scrollableDistance =
                gallerySection.offsetHeight - window.innerHeight;

            if (scrollableDistance <= 0) return;

            const travelled = Math.min(
                Math.max(-rect.top, 0),
                scrollableDistance
            );

            // Scroll progress from first to final frame.

            const progress =
                (travelled / scrollableDistance) * totalSteps;


            /* =================================
               DNA 3D ROTATION
            ================================= */

            const dnaRotation =
                progress * rotationPerStep;

            galleryDNA.style.setProperty(
                "--dna-angle",
                `${dnaRotation}deg`
            );


            /* =================================
               FOUR IMAGE POSITIONS
            ================================= */

            const galleryVisual =
                gallerySection.querySelector(".gallery-visual");

            const trackHeight = galleryVisual
                ? galleryVisual.clientHeight
                : galleryStage.clientHeight;

            const slotHeight =
                trackHeight / visibleSlots;

            galleryCards.forEach((card, index) => {

                const distance = index - progress;

                /*
                   Each photograph occupies one vertical slot.

                   The CSS controls image dimensions and preserves
                   the original aspect ratio. No scroll-based
                   scaling is applied to the frames.
                */

                const verticalPosition =
                    (distance + 0.5) * slotHeight;

                card.style.top =
                    `${verticalPosition}px`;


                // Opacity transition.

                let opacity = 1;

                if (distance < 0) {

                    opacity = Math.max(
                        0,
                        1 + distance
                    );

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


            /* =================================
               IMAGE COUNTER
            ================================= */

            // Starts at 04 and reaches 10 at the bottom.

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


        /* =================================
           OPTIMISED SCROLL LISTENER
        ================================= */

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

            const originalText =
                element.textContent.trim();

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

                if (!startTime) {
                    startTime = timestamp;
                }

                const elapsed =
                    timestamp - startTime;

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
       05 / PORTFOLIO INTRO EXPERIENCE
    ===================================== */

    const intro =
        document.getElementById("introScreen");

    const loadingBar =
        document.getElementById("loadingBar");

    const loadingPercentage =
        document.getElementById("loadingPercentage");

    const loadingMessage =
        document.getElementById("loadingMessage");


    // Fallback if the intro screen is absent.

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


    /* =====================================
       LOADING MESSAGES
    ===================================== */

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


    /* =====================================
       PROGRESS BAR CONTROL
    ===================================== */

    function updateProgress(value) {

        progress = Math.min(
            100,
            Math.max(progress, value)
        );

        loadingBar.style.width =
            `${progress}%`;

        loadingPercentage.textContent =
            `${Math.floor(progress)}%`;

    }

    updateProgress(5);


    /* =====================================
       TRACK PAGE READINESS
    ===================================== */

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


    /* =====================================
       LOADING PROGRESSION
    ===================================== */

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


    /* =====================================
       INTRO SEQUENCE
    ===================================== */

    Promise.all([
        allImagesLoaded,
        pageReady,
        minimumDisplayTime
    ]).then(() => {

        clearInterval(progressInterval);
        clearInterval(messageInterval);

        loadingMessage.textContent =
            "YOUR WORLD IS READY.";


        /* =================================
           FINAL PROGRESS
        ================================= */

        let finalProgress =
            Math.max(progress, 90);

        const finalInterval = setInterval(() => {

            finalProgress += 3;

            updateProgress(finalProgress);

            if (finalProgress >= 100) {

                clearInterval(finalInterval);

                updateProgress(100);


                /* =============================
                   STAGE 1: LOADING COMPLETE
                ============================= */

                setTimeout(() => {


                    /* =========================
                       STAGE 2: BRAND REVEAL
                    ========================= */

                    intro.classList.add("is-branding");


                    setTimeout(() => {


                        /* =====================
                           STAGE 3: HOMEPAGE
                        ===================== */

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
