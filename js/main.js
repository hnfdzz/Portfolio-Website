document.addEventListener("DOMContentLoaded", () => {
    if (window.lucide) {
        lucide.createIcons();
    }

    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
        gsap.registerPlugin(ScrollTrigger);
    }

    // =========================================================================
    // 1. LENIS SMOOTH SCROLL + SYNC DENGAN GSAP SCROLLTRIGGER
    // =========================================================================
    let lenis = null;
    if (typeof Lenis !== "undefined") {
        lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            direction: "vertical",
            gestureDirection: "vertical",
            smooth: true,
            smoothTouch: false,
            touchMultiplier: 1.8
        });

        if (typeof ScrollTrigger !== "undefined") {
            lenis.on("scroll", ScrollTrigger.update);
        }

        if (typeof gsap !== "undefined") {
            gsap.ticker.add((time) => {
                lenis.raf(time * 1000);
            });
            gsap.ticker.lagSmoothing(0);
        } else {
            function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            }
            requestAnimationFrame(raf);
        }
    }

    // Smooth scroll untuk semua link navigasi anchor (#projects, #experience, dll.)
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (e) => {
            const targetId = anchor.getAttribute("href");
            if (!targetId || targetId === "#") {
                e.preventDefault();
                if (lenis) lenis.scrollTo(0);
                else window.scrollTo({ top: 0, behavior: "smooth" });
                return;
            }
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                e.preventDefault();
                if (lenis) {
                    lenis.scrollTo(targetEl, { offset: -72, duration: 1.2 });
                } else {
                    targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            }
        });
    });

    // =========================================================================
    // 2. GLOBAL STARFIELD & METEOR LAYER
    // =========================================================================
    function initGlobalStarfieldAndMeteors() {
        const starCanvas = document.getElementById("globalStarsCanvas");
        if (!starCanvas) return;

        const ctx = starCanvas.getContext("2d");
        let w = (starCanvas.width = window.innerWidth);
        let h = (starCanvas.height = window.innerHeight);

        window.addEventListener("resize", () => {
            w = starCanvas.width = window.innerWidth;
            h = starCanvas.height = window.innerHeight;
        });

        const starCount = Math.min(180, Math.floor((w * h) / 9000));
        const stars = Array.from({ length: starCount }, () => ({
            x: Math.random() * w,
            y: Math.random() * h,
            radius: Math.random() * 1.5 + 0.4,
            alpha: Math.random() * 0.7 + 0.2,
            twinkleSpeed: (Math.random() * 0.015 + 0.005) * (Math.random() < 0.5 ? 1 : -1),
            driftY: Math.random() * 0.12 + 0.03
        }));

        const shootingStars = [];

        function spawnShootingStar() {
            const startX = Math.random() * (w * 1.1);
            const startY = Math.random() * (h * 0.45);
            const angle = (Math.PI / 180) * (32 + Math.random() * 12);
            const speed = 11 + Math.random() * 7;

            shootingStars.push({
                x: startX,
                y: startY,
                vx: -Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                length: 110 + Math.random() * 90,
                alpha: 1,
                decay: 0.014 + Math.random() * 0.008
            });
        }

        setTimeout(spawnShootingStar, 1200);
        setInterval(() => {
            if (document.visibilityState === "visible" && shootingStars.length < 3) {
                spawnShootingStar();
            }
        }, 2800);

        function drawStarLayer() {
            ctx.clearRect(0, 0, w, h);

            const isLight = document.documentElement.getAttribute("data-theme") === "light";
            const starRGB = isLight ? "37, 99, 235" : "147, 197, 253";

            for (let i = 0; i < stars.length; i++) {
                const s = stars[i];
                s.alpha += s.twinkleSpeed;
                if (s.alpha > 0.95 || s.alpha < 0.15) {
                    s.twinkleSpeed *= -1;
                }

                s.y -= s.driftY;
                if (s.y < 0) {
                    s.y = h;
                    s.x = Math.random() * w;
                }

                ctx.beginPath();
                ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${starRGB}, ${s.alpha.toFixed(2)})`;
                ctx.fill();
            }

            for (let i = shootingStars.length - 1; i >= 0; i--) {
                const m = shootingStars[i];
                m.x += m.vx;
                m.y += m.vy;
                m.alpha -= m.decay;

                if (m.alpha <= 0 || m.x < -200 || m.y > h + 200) {
                    shootingStars.splice(i, 1);
                    continue;
                }

                const mag = Math.hypot(m.vx, m.vy);
                const tailX = m.x - (m.vx / mag) * m.length;
                const tailY = m.y - (m.vy / mag) * m.length;

                const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
                grad.addColorStop(0, isLight ? `rgba(37, 99, 235, ${m.alpha})` : `rgba(255, 255, 255, ${m.alpha})`);
                grad.addColorStop(0.35, `rgba(96, 165, 250, ${(m.alpha * 0.65).toFixed(2)})`);
                grad.addColorStop(1, "rgba(96, 165, 250, 0)");

                ctx.beginPath();
                ctx.moveTo(m.x, m.y);
                ctx.lineTo(tailX, tailY);
                ctx.strokeStyle = grad;
                ctx.lineWidth = 2.2;
                ctx.lineCap = "round";
                ctx.stroke();

                ctx.beginPath();
                ctx.arc(m.x, m.y, 2.3, 0, Math.PI * 2);
                ctx.fillStyle = isLight ? `rgba(37, 99, 235, ${m.alpha})` : `rgba(255, 255, 255, ${m.alpha})`;
                ctx.fill();
            }

            requestAnimationFrame(drawStarLayer);
        }

        drawStarLayer();
    }

    initGlobalStarfieldAndMeteors();

    // =========================================================================
    // 3. THREE.JS 3D WIREFRAME PLANET & ORBIT
    // =========================================================================
    function init3DSpace() {
        const container = document.getElementById("canvas3dContainer");
        if (!container || typeof THREE === "undefined") return;

        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
        camera.position.z = 15;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const starsCount = 1400;
        const starGeometry = new THREE.BufferGeometry();
        const starPositions = new Float32Array(starsCount * 3);

        for (let i = 0; i < starsCount * 3; i += 3) {
            starPositions[i] = (Math.random() - 0.5) * 110;
            starPositions[i + 1] = (Math.random() - 0.5) * 110;
            starPositions[i + 2] = (Math.random() - 0.5) * 110;
        }

        starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
        const starMaterial = new THREE.PointsMaterial({
            color: 0x88ccff,
            size: 0.16,
            transparent: true,
            opacity: 0.85
        });
        const starField = new THREE.Points(starGeometry, starMaterial);
        scene.add(starField);

        const planetGroup = new THREE.Group();

        const coreGeo = new THREE.IcosahedronGeometry(4.2, 2);
        const coreMat = new THREE.MeshBasicMaterial({
            color: 0x3b82f6,
            wireframe: true,
            transparent: true,
            opacity: 0.35
        });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        planetGroup.add(coreMesh);

        const orbitGeo = new THREE.TorusGeometry(6.3, 0.05, 16, 100);
        const orbitMat = new THREE.MeshBasicMaterial({
            color: 0x60a5fa,
            wireframe: true,
            transparent: true,
            opacity: 0.55
        });
        const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
        orbitRing.rotation.x = Math.PI / 3;
        planetGroup.add(orbitRing);

        scene.add(planetGroup);

        if (typeof gsap !== "undefined") {
            gsap.from(planetGroup.scale, {
                x: 0.2, y: 0.2, z: 0.2,
                duration: 1.6,
                ease: "elastic.out(1, 0.6)"
            });

            if (typeof ScrollTrigger !== "undefined") {
                gsap.to(planetGroup.rotation, {
                    z: Math.PI * 0.75,
                    scrollTrigger: {
                        trigger: "#hero",
                        start: "top top",
                        end: "bottom top",
                        scrub: 1.5
                    }
                });
            }
        }

        let mouseX = 0;
        let mouseY = 0;
        let targetX = 0;
        let targetY = 0;

        window.addEventListener("mousemove", (e) => {
            mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
            mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        function animate() {
            requestAnimationFrame(animate);

            planetGroup.rotation.y += 0.003;
            planetGroup.rotation.x += 0.001;
            starField.rotation.y -= 0.0003;

            targetX += (mouseX - targetX) * 0.05;
            targetY += (mouseY - targetY) * 0.05;

            planetGroup.position.x = targetX * 1.5;
            planetGroup.position.y = -targetY * 1.5;

            renderer.render(scene, camera);
        }

        animate();

        window.addEventListener("resize", () => {
            if (!container) return;
            const w = container.clientWidth || window.innerWidth;
            const h = container.clientHeight || window.innerHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        });
    }

    init3DSpace();

    // =========================================================================
    // 4. GSAP + SCROLLTRIGGER (WORD-BY-WORD REVEAL & SECTION CHOREOGRAPHY)
    // =========================================================================
    function splitTextNodesToWords(element) {
        if (!element || element.dataset.wordsSplit === "true") return [];
        element.dataset.wordsSplit = "true";

        const wordSpans = [];
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                const parent = node.parentElement;
                if (parent && (parent.id === "heroInteractiveText" || parent.classList.contains("cursor-blink"))) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        });

        const textNodes = [];
        let currentNode;
        while ((currentNode = walker.nextNode())) {
            textNodes.push(currentNode);
        }

        textNodes.forEach((textNode) => {
            const tokens = textNode.nodeValue.split(/(\s+)/);
            const frag = document.createDocumentFragment();

            tokens.forEach((token) => {
                if (!token) return;
                if (/^\s+$/.test(token)) {
                    frag.appendChild(document.createTextNode(token));
                } else {
                    const mask = document.createElement("span");
                    mask.className = "word-mask";
                    mask.style.display = "inline-block";
                    mask.style.overflow = "hidden";
                    mask.style.verticalAlign = "bottom";

                    const inner = document.createElement("span");
                    inner.className = "word-inner";
                    inner.style.display = "inline-block";
                    inner.style.willChange = "transform, opacity";
                    inner.textContent = token;

                    mask.appendChild(inner);
                    frag.appendChild(mask);
                    wordSpans.push(inner);
                }
            });

            textNode.parentNode.replaceChild(frag, textNode);
        });

        return wordSpans;
    }

    function initGSAPAnimations() {
        if (typeof gsap === "undefined") return;

        // A. Hero Word-by-Word Reveal + Stagger Elements
        const heroTitle = document.querySelector(".hero-title");
        const heroWords = splitTextNodesToWords(heroTitle);

        const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });

        heroTl.from(".hero-badge", {
            y: 22,
            opacity: 0,
            duration: 0.65,
            clearProps: "transform"
        });

        if (heroWords.length > 0) {
            heroTl.from(heroWords, {
                yPercent: 115,
                opacity: 0,
                rotateZ: 2,
                duration: 0.75,
                stagger: 0.045,
                clearProps: "transform"
            }, "-=0.35");
        }

        heroTl.from([".hero-subtitle", ".hero-card", ".hero-bottom-bar"], {
            y: 28,
            opacity: 0,
            duration: 0.75,
            stagger: 0.12,
            clearProps: "transform"
        }, "-=0.4");

        if (typeof ScrollTrigger === "undefined") return;

        // B. Judul Section & Contact Muncul Per Kata Saat Di-scroll
        const headingTargets = document.querySelectorAll(".section-title, .contact-title");
        headingTargets.forEach((heading) => {
            const words = splitTextNodesToWords(heading);
            if (words.length === 0) return;

            gsap.fromTo(words,
                { yPercent: 115, opacity: 0 },
                {
                    yPercent: 0,
                    opacity: 1,
                    duration: 0.7,
                    stagger: 0.055,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: heading,
                        start: "top 88%",
                        toggleActions: "play none none reverse"
                    }
                }
            );
        });

        // C. Badge, Subjudul, Filter Bar, & Stats Bar Muncul Saat Di-scroll
        const scrollBlocks = document.querySelectorAll(
            ".section-badge, .section-header > p, .contact-subtitle, .ig-feed-controls, .exp-stats-bar"
        );
        scrollBlocks.forEach((el) => {
            gsap.fromTo(el,
                { y: 28, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.75,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: el,
                        start: "top 88%",
                        toggleActions: "play none none reverse"
                    }
                }
            );
        });

        // D. About Container Split Reveal
        const aboutLeft = document.querySelector(".about-left-card");
        const aboutBio = document.querySelector(".about-bio");
        if (aboutLeft && aboutBio) {
            gsap.fromTo([aboutLeft, aboutBio],
                { y: 36, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.85,
                    stagger: 0.16,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: ".about-container",
                        start: "top 84%",
                        toggleActions: "play none none reverse"
                    }
                }
            );
        }
    }

    initGSAPAnimations();

    // =========================================================================
    // 5. MOTION ONE (CARD ENTRANCE & SPRING HOVER MICRO-INTERACTIONS)
    // =========================================================================
    function initMotionInteractions() {
        if (!window.Motion) return;
        const { animate, inView, hover, press } = window.Motion;

        // A. Animasi Masuk Card Pengalaman & Prestasi Saat Terlihat
        document.querySelectorAll(".exp-card").forEach((card, idx) => {
            card.style.opacity = "0";
            inView(card, () => {
                animate(
                    card,
                    { opacity: [0, 1], y: [34, 0], scale: [0.985, 1] },
                    {
                        duration: 0.65,
                        delay: Math.min(idx * 0.08, 0.24),
                        easing: [0.22, 1, 0.36, 1]
                    }
                );

                // Stagger role badges di dalam masing-masing card
                const badges = card.querySelectorAll(".role-badge");
                if (badges.length > 0) {
                    badges.forEach((badge, bIdx) => {
                        animate(
                            badge,
                            { opacity: [0, 1], x: [-16, 0] },
                            {
                                duration: 0.5,
                                delay: 0.18 + bIdx * 0.07,
                                easing: [0.22, 1, 0.36, 1]
                            }
                        );
                    });
                }
            }, { margin: "-60px" });

            // Spring hover halus pada card pengalaman
            hover(card, () => {
                animate(card, { y: -4 }, { duration: 0.28, easing: [0.22, 1, 0.36, 1] });
                return () => animate(card, { y: 0 }, { duration: 0.28, easing: [0.22, 1, 0.36, 1] });
            });
        });

        // B. Hover Micro-Interaction pada Role Badges
        document.querySelectorAll(".role-badge").forEach((badge) => {
            hover(badge, () => {
                animate(badge, { x: 5 }, { duration: 0.22, easing: "ease-out" });
                return () => animate(badge, { x: 0 }, { duration: 0.22, easing: "ease-out" });
            });
        });

        // C. Animasi Masuk & Hover pada Contact Cards
        const contactGrid = document.querySelector(".contact-cards-grid");
        if (contactGrid) {
            const contactCards = contactGrid.querySelectorAll(".contact-card");
            contactCards.forEach((c) => { c.style.opacity = "0"; });

            inView(contactGrid, () => {
                contactCards.forEach((cCard, i) => {
                    animate(
                        cCard,
                        { opacity: [0, 1], y: [26, 0], scale: [0.96, 1] },
                        {
                            duration: 0.55,
                            delay: i * 0.09,
                            easing: [0.22, 1, 0.36, 1]
                        }
                    );
                });
            }, { margin: "-50px" });

            contactCards.forEach((cCard) => {
                hover(cCard, () => {
                    animate(cCard, { y: -5, scale: 1.015 }, { duration: 0.25, easing: [0.22, 1, 0.36, 1] });
                    return () => animate(cCard, { y: 0, scale: 1 }, { duration: 0.25, easing: [0.22, 1, 0.36, 1] });
                });
                press(cCard, () => {
                    animate(cCard, { scale: 0.98 }, { duration: 0.12 });
                    return () => animate(cCard, { scale: 1.015 }, { duration: 0.15 });
                });
            });
        }

        // D. Animasi Masuk & Hover pada Stat Cards & Hero Profile Card
        document.querySelectorAll(".stat-card, .hero-card").forEach((card) => {
            hover(card, () => {
                animate(card, { y: -4, scale: 1.02 }, { duration: 0.24, easing: [0.22, 1, 0.36, 1] });
                return () => animate(card, { y: 0, scale: 1 }, { duration: 0.24, easing: [0.22, 1, 0.36, 1] });
            });
        });

        // E. Tactile Press pada Filter Pills & Tombol Utama
        document.querySelectorAll(".filter-btn, .btn-primary, .ig-arrow-btn").forEach((btn) => {
            press(btn, () => {
                animate(btn, { scale: 0.94 }, { duration: 0.1 });
                return () => animate(btn, { scale: 1 }, { duration: 0.18 });
            });
        });
    }

    initMotionInteractions();

    // =========================================================================
    // 6. TYPEWRITER HERO TEXT
    // =========================================================================
    const interactiveText = document.getElementById("heroInteractiveText");
    if (interactiveText) {
        const words = JSON.parse(interactiveText.getAttribute("data-words") || '["Fullstack Web"]');
        let wordIndex = 0;
        let charIndex = words[0].length;
        let isDeleting = true;

        function typeLoop() {
            const currentWord = words[wordIndex];
            if (isDeleting) {
                charIndex--;
                interactiveText.textContent = currentWord.substring(0, charIndex);
            } else {
                charIndex++;
                interactiveText.textContent = currentWord.substring(0, charIndex);
            }

            let speed = isDeleting ? 55 : 95;

            if (!isDeleting && charIndex === currentWord.length) {
                speed = 2000;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                speed = 400;
            }

            setTimeout(typeLoop, speed);
        }

        setTimeout(typeLoop, 2200);
    }

    // =========================================================================
    // 7. NAVBAR SCROLL HIDE/SHOW & THEME TOGGLE
    // =========================================================================
    const headerElement = document.querySelector("header");
    if (headerElement) {
        let lastScrollY = window.scrollY;
        window.addEventListener("scroll", () => {
            const currentScrollY = window.scrollY;
            if (currentScrollY > 50) {
                headerElement.classList.add("scrolled");
            } else {
                headerElement.classList.remove("scrolled");
            }

            if (currentScrollY > lastScrollY && currentScrollY > 100) {
                headerElement.classList.add("nav-hidden");
            } else {
                headerElement.classList.remove("nav-hidden");
            }
            lastScrollY = currentScrollY;
        }, { passive: true });
    }

    const themeToggle = document.getElementById("themeToggle");
    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const html = document.documentElement;
            const current = html.getAttribute("data-theme");
            const next = current === "dark" ? "light" : "dark";
            html.setAttribute("data-theme", next);

            if (window.Motion) {
                Motion.animate(themeToggle, { rotate: [0, 180] }, { duration: 0.4 });
            }
        });
    }

    // =========================================================================
    // 8. PROJECT CAROUSEL FEED + MOTION CARD ENTRANCE & HOVER
    // =========================================================================
    const projectsGrid = document.getElementById("projectsGrid");
    const likedState = {};
    const savedState = {};

    function renderSingleInstagramCarousel(filter = "all") {
        if (!projectsGrid || typeof projectsData === "undefined") return;

        const filtered = filter === "all"
            ? projectsData
            : projectsData.filter(p => p.category === filter);

        if (filtered.length === 0) return;

        let currentIndex = 0;

        const createFallbackSVG = (title, category) => {
            const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'>
                <defs>
                    <linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'>
                        <stop offset='0%' stop-color='#0f172a'/>
                        <stop offset='100%' stop-color='#1e3a8a'/>
                    </linearGradient>
                </defs>
                <rect width='800' height='600' fill='url(#g)'/>
                <circle cx='400' cy='260' r='90' fill='none' stroke='#3b82f6' stroke-width='2' stroke-dasharray='6 6'/>
                <text x='400' y='255' fill='#f8fafc' font-family='sans-serif' font-size='26' font-weight='bold' text-anchor='middle'>${title}</text>
                <text x='400' y='290' fill='#93c5fd' font-family='sans-serif' font-size='16' text-anchor='middle'>${category} • Screenshot Preview</text>
                <text x='400' y='345' fill='#64748b' font-family='sans-serif' font-size='13' text-anchor='middle'>Simpan screenshot ke: assets/images/projects/</text>
            </svg>`;
            return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
        };

        projectsGrid.innerHTML = `
            <article class="ig-single-post">
                <div class="ig-post-header">
                    <div class="ig-user-info">
                        <div class="ig-avatar-ring">
                            <img src="assets/images/profile.jpg" alt="hanif.dev" onerror="this.src='https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'">
                        </div>
                        <div>
                            <div class="ig-username">
                                <span id="igHandle">${filtered[0].handle}</span>
                                <i data-lucide="badge-check" class="ig-verified"></i>
                            </div>
                            <div class="ig-location" id="igCategory">${filtered[0].categoryLabel}</div>
                        </div>
                    </div>
                    <a id="igDemoLink" href="${filtered[0].liveUrl || filtered[0].demoUrl}" target="_blank" rel="noopener noreferrer" class="ig-ext-link" title="${filtered[0].liveUrl ? 'Kunjungi Live Website' : 'Lihat Repository'}">
                        <i data-lucide="external-link" style="width:18px;"></i>
                    </a>
                </div>

                <div class="ig-carousel-viewport" id="igViewport">
                    <div class="ig-slides-track" id="igSlidesTrack">
                        ${filtered.map(proj => `
                            <div class="ig-slide-item">
                                <img src="${proj.image}" alt="${proj.title}" draggable="false" onerror="this.onerror=null; this.src='${createFallbackSVG(proj.title, proj.categoryLabel)}';">
                            </div>
                        `).join('')}
                    </div>

                    <span class="ig-slide-badge" id="igSlideCounter">1/${filtered.length}</span>

                    ${filtered.length > 1 ? `
                        <button type="button" class="ig-inner-arrow prev hidden" id="igPrevSlide" aria-label="Foto Sebelumnya">
                            <i data-lucide="chevron-left"></i>
                        </button>
                        <button type="button" class="ig-inner-arrow next" id="igNextSlide" aria-label="Foto Berikutnya">
                            <i data-lucide="chevron-right"></i>
                        </button>
                    ` : ''}

                    <div class="ig-heart-burst" id="igHeartBurst">
                        <i data-lucide="heart" style="width:72px; height:72px; fill:#ef4444; color:#ef4444;"></i>
                    </div>
                </div>

                <div class="ig-actions">
                    <div class="ig-actions-left">
                        <button type="button" class="ig-action-btn" id="igLikeBtn" aria-label="Like Project">
                            <i data-lucide="heart"></i>
                        </button>
                        <a id="igCodeBtn" href="${filtered[0].demoUrl}" target="_blank" rel="noopener noreferrer" class="ig-action-btn" aria-label="Source Code">
                            <i data-lucide="code-2"></i>
                        </a>
                        <a href="#contact" class="ig-action-btn" aria-label="Diskusi Proyek">
                            <i data-lucide="send"></i>
                        </a>
                    </div>

                    <div class="ig-dots" id="igDots">
                        ${filtered.map((_, i) => `
                            <button type="button" class="ig-dot ${i === 0 ? 'active' : ''}" data-index="${i}" aria-label="Slide ${i + 1}"></button>
                        `).join('')}
                    </div>

                    <button type="button" class="ig-action-btn" id="igBookmarkBtn" aria-label="Simpan Proyek">
                        <i data-lucide="bookmark"></i>
                    </button>
                </div>

                <div class="ig-body" id="igCaptionBody">
                    <div class="ig-likes"><span id="igLikeCount">${filtered[0].likes}</span> suka</div>
                    <p class="ig-caption">
                        <strong id="igProjTitle">${filtered[0].title}</strong> — <span id="igProjDesc">${filtered[0].description}</span>
                    </p>
                    <div class="ig-hashtags" id="igProjTags">
                        ${filtered[0].tags.map(t => `<span class="ig-tag">#${t.replace(/\s+/g, '')}</span>`).join(' ')}
                    </div>
                    <div id="igLiveBtnWrap" style="margin-top: 14px; display: ${filtered[0].liveUrl ? 'flex' : 'none'};">
                        <a id="igLiveVisitBtn" href="${filtered[0].liveUrl || '#'}" target="_blank" rel="noopener noreferrer" style="display:inline-flex; align-items:center; gap:7px; padding:8px 16px; border-radius:999px; background:linear-gradient(135deg, #2563eb, #3b82f6); color:#ffffff; font-size:0.84rem; font-weight:600; text-decoration:none; box-shadow:0 4px 14px rgba(37, 99, 235, 0.35); transition:transform 0.2s ease, box-shadow 0.2s ease;">
                            <span>Kunjungi Website</span>
                            <i data-lucide="arrow-up-right" style="width:16px; height:16px;"></i>
                        </a>
                    </div>
                </div>
            </article>
        `;

        if (window.lucide) {
            lucide.createIcons();
        }

        const singlePostCard = projectsGrid.querySelector(".ig-single-post");
        if (window.Motion && singlePostCard) {
            Motion.animate(
                singlePostCard,
                { opacity: [0, 1], y: [24, 0], scale: [0.97, 1] },
                { duration: 0.5, easing: [0.22, 1, 0.36, 1] }
            );
            Motion.hover(singlePostCard, () => {
                Motion.animate(singlePostCard, { y: -4 }, { duration: 0.28, easing: [0.22, 1, 0.36, 1] });
                return () => Motion.animate(singlePostCard, { y: 0 }, { duration: 0.28, easing: [0.22, 1, 0.36, 1] });
            });
        }

        const track = document.getElementById("igSlidesTrack");
        const viewport = document.getElementById("igViewport");
        const prevBtn = document.getElementById("igPrevSlide");
        const nextBtn = document.getElementById("igNextSlide");
        const counterEl = document.getElementById("igSlideCounter");
        const dots = document.querySelectorAll(".ig-dot");

        const handleEl = document.getElementById("igHandle");
        const categoryEl = document.getElementById("igCategory");
        const demoLinkEl = document.getElementById("igDemoLink");
        const codeBtnEl = document.getElementById("igCodeBtn");
        const likeBtn = document.getElementById("igLikeBtn");
        const likeCountEl = document.getElementById("igLikeCount");
        const bookmarkBtn = document.getElementById("igBookmarkBtn");
        const titleEl = document.getElementById("igProjTitle");
        const descEl = document.getElementById("igProjDesc");
        const tagsEl = document.getElementById("igProjTags");
        const captionBody = document.getElementById("igCaptionBody");
        const heartBurst = document.getElementById("igHeartBurst");

        function goToSlide(index) {
            if (index < 0) index = 0;
            if (index >= filtered.length) index = filtered.length - 1;
            currentIndex = index;

            const item = filtered[currentIndex];
            track.style.transform = `translateX(-${currentIndex * 100}%)`;

            counterEl.textContent = `${currentIndex + 1}/${filtered.length}`;
            dots.forEach((dot, i) => dot.classList.toggle("active", i === currentIndex));

            if (prevBtn) prevBtn.classList.toggle("hidden", currentIndex === 0);
            if (nextBtn) nextBtn.classList.toggle("hidden", currentIndex === filtered.length - 1);

            handleEl.textContent = item.handle;
            categoryEl.textContent = item.categoryLabel;
            demoLinkEl.href = item.liveUrl || item.demoUrl;
            demoLinkEl.title = item.liveUrl ? "Kunjungi Live Website" : "Lihat Repository";
            codeBtnEl.href = item.demoUrl;

            const liveBtnWrap = document.getElementById("igLiveBtnWrap");
            const liveVisitBtn = document.getElementById("igLiveVisitBtn");
            if (liveBtnWrap && liveVisitBtn) {
                if (item.liveUrl) {
                    liveBtnWrap.style.display = "flex";
                    liveVisitBtn.href = item.liveUrl;
                } else {
                    liveBtnWrap.style.display = "none";
                }
            }
            titleEl.textContent = item.title;
            descEl.textContent = item.description;
            tagsEl.innerHTML = item.tags.map(t => `<span class="ig-tag">#${t.replace(/\s+/g, '')}</span>`).join(' ');

            const isLiked = !!likedState[item.id];
            const isSaved = !!savedState[item.id];
            likeBtn.classList.toggle("liked", isLiked);
            bookmarkBtn.classList.toggle("saved", isSaved);
            likeCountEl.textContent = isLiked ? item.likes + 1 : item.likes;

            if (window.Motion) {
                Motion.animate(captionBody, { opacity: [0.4, 1], y: [6, 0] }, { duration: 0.25 });
            }
        }

        if (prevBtn) prevBtn.addEventListener("click", (e) => { e.stopPropagation(); goToSlide(currentIndex - 1); });
        if (nextBtn) nextBtn.addEventListener("click", (e) => { e.stopPropagation(); goToSlide(currentIndex + 1); });

        dots.forEach(dot => {
            dot.addEventListener("click", () => {
                goToSlide(parseInt(dot.getAttribute("data-index"), 10));
            });
        });

        function triggerLike(forceTrue = false) {
            const item = filtered[currentIndex];
            if (forceTrue && likedState[item.id]) return;
            likedState[item.id] = forceTrue ? true : !likedState[item.id];

            const isLiked = likedState[item.id];
            likeBtn.classList.toggle("liked", isLiked);
            likeCountEl.textContent = isLiked ? item.likes + 1 : item.likes;

            if (window.Motion) {
                Motion.animate(likeBtn, { scale: [1, 1.35, 1] }, { duration: 0.35 });
            }
        }

        likeBtn.addEventListener("click", () => triggerLike(false));

        bookmarkBtn.addEventListener("click", () => {
            const item = filtered[currentIndex];
            savedState[item.id] = !savedState[item.id];
            bookmarkBtn.classList.toggle("saved", savedState[item.id]);

            if (window.Motion) {
                Motion.animate(bookmarkBtn, { scale: [1, 1.25, 1] }, { duration: 0.3 });
            }
        });

        viewport.addEventListener("dblclick", () => {
            triggerLike(true);
            heartBurst.classList.add("active");
            setTimeout(() => heartBurst.classList.remove("active"), 700);
        });

        let startX = 0;
        let currentTranslate = 0;
        let isDragging = false;

        function onDragStart(clientX) {
            startX = clientX;
            isDragging = true;
            track.style.transition = "none";
        }

        function onDragMove(clientX) {
            if (!isDragging) return;
            const diff = clientX - startX;
            const viewportWidth = viewport.offsetWidth;
            currentTranslate = (-currentIndex * viewportWidth) + diff;
            track.style.transform = `translateX(${currentTranslate}px)`;
        }

        function onDragEnd(clientX) {
            if (!isDragging) return;
            isDragging = false;
            track.style.transition = "transform 0.38s cubic-bezier(0.25, 1, 0.5, 1)";
            const diff = clientX - startX;

            if (diff < -50 && currentIndex < filtered.length - 1) {
                goToSlide(currentIndex + 1);
            } else if (diff > 50 && currentIndex > 0) {
                goToSlide(currentIndex - 1);
            } else {
                goToSlide(currentIndex);
            }
        }

        viewport.addEventListener("touchstart", (e) => onDragStart(e.touches[0].clientX), { passive: true });
        viewport.addEventListener("touchmove", (e) => onDragMove(e.touches[0].clientX), { passive: true });
        viewport.addEventListener("touchend", (e) => onDragEnd(e.changedTouches[0].clientX));

        viewport.addEventListener("mousedown", (e) => {
            if (e.target.closest("button")) return;
            onDragStart(e.clientX);
        });
        window.addEventListener("mousemove", (e) => onDragMove(e.clientX));
        window.addEventListener("mouseup", (e) => onDragEnd(e.clientX));

        const outerLeftBtn = document.getElementById("scrollLeftBtn");
        const outerRightBtn = document.getElementById("scrollRightBtn");
        if (outerLeftBtn) outerLeftBtn.onclick = () => goToSlide(currentIndex - 1);
        if (outerRightBtn) outerRightBtn.onclick = () => goToSlide(currentIndex + 1);

        if (typeof ScrollTrigger !== "undefined") {
            ScrollTrigger.refresh();
        }
    }

    renderSingleInstagramCarousel("all");

    const allFilterButtons = document.querySelectorAll(".filter-btn");
    allFilterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const filterValue = btn.getAttribute("data-filter");

            allFilterButtons.forEach(b => {
                b.classList.toggle("active", b.getAttribute("data-filter") === filterValue);
            });

            renderSingleInstagramCarousel(filterValue);

            if (btn.closest(".hero-bottom-bar")) {
                const projectSection = document.getElementById("projects");
                if (projectSection) {
                    if (lenis) {
                        lenis.scrollTo(projectSection, { offset: -72, duration: 1.2 });
                    } else {
                        projectSection.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                }
            }
        });
    });
});


