
document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       SECTION PROGRESS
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

        let ticking = false;

        function handleScroll() {

            if (ticking) return;

            ticking = true;

            requestAnimationFrame(() => {

                updateSectionProgress();
                ticking = false;

            });

        }

        window.addEventListener("scroll", handleScroll, {
            passive: true
        });

        window.addEventListener("resize", handleScroll);

        updateSectionProgress();

    }


    /* =====================================
       HERO SCRAMBLE DECODE
    ===================================== */

    function startHeroScramble() {

        const elements = document.querySelectorAll(".scramble-text");
        const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@";

        elements.forEach((element, wordIndex) => {

            if (element.dataset.scrambleStarted === "true") return;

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

                        if (index < resolvedCount || progress === 1) {

                            span.textContent = letters[index];
                            span.classList.add("decoded");

                        } else {

                            span.textContent =
                                characters[
                                    Math.floor(Math.random() * characters.length)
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
       PORTFOLIO INTRO EXPERIENCE
    ===================================== */

    const intro = document.getElementById("introScreen");

    const loadingBar = document.getElementById("loadingBar");
    const loadingPercentage = document.getElementById("loadingPercentage");
    const loadingMessage = document.getElementById("loadingMessage");


    // If intro elements are missing, run the homepage normally.

    if (!intro || !loadingBar || !loadingPercentage || !loadingMessage) {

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

        messageIndex = (messageIndex + 1) % messages.length;

        loadingMessage.textContent = messages[messageIndex];

    }, 550);


    /* =====================================
       PROGRESS BAR CONTROL
    ===================================== */

    function updateProgress(value) {

        progress = Math.min(100, Math.max(progress, value));

        loadingBar.style.width = `${progress}%`;

        loadingPercentage.textContent =
            `${Math.floor(progress)}%`;

    }

    updateProgress(5);


    /* =====================================
       TRACK ACTUAL PAGE READINESS
    ===================================== */

    const images = [...document.images];

    const imagePromises = images.map(image => {

        if (image.complete) {
            return Promise.resolve();
        }

        return new Promise(resolve => {

            image.addEventListener("load", resolve, { once: true });
            image.addEventListener("error", resolve, { once: true });

        });

    });

    const allImagesLoaded = Promise.all(imagePromises);

    const pageReady = new Promise(resolve => {

        if (document.readyState === "complete") {

            resolve();

        } else {

            window.addEventListener("load", resolve, { once: true });

        }

    });


    /* =====================================
       FASTER LOADING PROGRESSION
    ===================================== */

    let simulatedProgress = 5;

    const progressInterval = setInterval(() => {

        if (simulatedProgress < 90) {

            simulatedProgress +=
                simulatedProgress < 65 ? 1.3 : 0.65;

            simulatedProgress = Math.min(simulatedProgress, 90);

            updateProgress(simulatedProgress);

        }

    }, 70);


    // Reduced minimum display time.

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

        loadingMessage.textContent = "YOUR WORLD IS READY.";


        /* =================================
           FINAL 10% PROGRESS
        ================================= */

        let finalProgress = Math.max(progress, 90);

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


                    // Allow the branding transition to finish.

                    setTimeout(() => {


                        /* =====================
                           STAGE 3: HOMEPAGE
                        ===================== */

                        document.body.classList.add("site-revealing");

                        intro.classList.add("intro-exit");

                        document.body.classList.remove("intro-active");


                        // Start hero scramble as the homepage appears.

                        startHeroScramble();


                        // Remove intro after the exit transition.

                        setTimeout(() => {

                            intro.remove();

                            document.body.classList.remove("site-revealing");

                        }, 1000);

                    }, 1200);

                }, 250);

            }

        }, 35);

    });

});
