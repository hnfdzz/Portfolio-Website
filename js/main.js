document.addEventListener("DOMContentLoaded", () => {
    // Daftarkan plugin GSAP ScrollTrigger
    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
        gsap.registerPlugin(ScrollTrigger);
    }

    // ==========================================
    // 1. THREE.JS 3D SPACE & PLANET BACKGROUND + GSAP PARALLAX
    // ==========================================
    let planetGroupRef = null;
    let starFieldRef = null;

    function init3DSpace() {
        const container = document.getElementById("canvas3dContainer");
        if (!container || typeof THREE === "undefined") return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
            60,
            container.clientWidth / container.clientHeight,
            0.1,
            1000
        );
        camera.position.z = 15;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // A. STARFIELD (Partikel Bintang)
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
        starFieldRef = starField;

        // B. PLANET GLOBE (Wireframe Sphere + Orbit Ring)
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
        planetGroupRef = planetGroup;

        // GSAP Intro & ScrollTrigger pada 3D Planet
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

        // C. INTERAKTIVITAS MOUSE PARALLAX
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
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        });
    }

    init3DSpace();

    // ==========================================
    // 2. GSAP HERO & SECTION SCROLL ANIMATIONS
    // ==========================================
    function initGSAPAnimations() {
        if (typeof gsap === "undefined") return;

        // Hero Stagger Entrance
        gsap.from(".gsap-hero", {
            y: 35,
            opacity: 0,
            duration: 0.9,
            stagger: 0.14,
            ease: "power3.out",
            clearProps: "transform"
        });

        // Scroll-triggered reveal untuk setiap section
        if (typeof ScrollTrigger !== "undefined") {
            gsap.utils.toArray(".gsap-reveal").forEach((elem) => {
                gsap.fromTo(elem,
                    { y: 45, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.85,
                        ease: "power3.out",
                        scrollTrigger: {
                            trigger: elem,
                            start: "top 86%",
                            toggleActions: "play none none reverse"
                        }
                    }
                );
            });
        }
    }

    initGSAPAnimations();

    // ==========================================
    // 3. TYPING EFFECT PADA HERO TITLE
    // ==========================================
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

    // ==========================================
    // 4. HEADER SCROLL & THEME TOGGLE
    // ==========================================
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

    // ==========================================
    // 5. INSTAGRAM-STYLE HORIZONTAL PROJECT FEED
    // ==========================================
    const projectsGrid = document.getElementById("projectsGrid");

    function renderProjects(filter = "all") {
        if (!projectsGrid || typeof projectsData === "undefined") return;
        projectsGrid.innerHTML = "";

        const filtered = filter === "all"
            ? projectsData
            : projectsData.filter(p => p.category === filter);

        filtered.forEach((project, idx) => {
            const postCard = document.createElement("article");
            postCard.className = "ig-post-card";
            postCard.innerHTML = `
                <!-- IG Header -->
                <div class="ig-post-header">
                    <div class="ig-user-info">
                        <div class="ig-avatar-ring">
                            <img src="assets/images/profile.jpg" alt="${project.handle}" onerror="this.src='https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'">
                        </div>
                        <div>
                            <div class="ig-username">${project.handle} <i data-lucide="badge-check" class="ig-verified"></i></div>
                            <div class="ig-location">${project.categoryLabel}</div>
                        </div>
                    </div>
                    <a href="${project.demoUrl}" target="_blank" rel="noopener noreferrer" class="ig-ext-link" title="Lihat Repository / Demo">
                        <i data-lucide="external-link" style="width:18px;"></i>
                    </a>
                </div>

                <!-- IG Demo Image Preview (Double click to like!) -->
                <div class="ig-media-box" data-id="${project.id}">
                    <img src="${project.image}" alt="${project.title}" loading="lazy">
                    <div class="ig-heart-burst">
                        <i data-lucide="heart" style="width:64px; height:64px; fill:#ef4444; color:#ef4444;"></i>
                    </div>
                    <span class="ig-slide-badge">${idx + 1}/${filtered.length}</span>
                </div>

                <!-- IG Action Icons -->
                <div class="ig-actions">
                    <div class="ig-actions-left">
                        <button class="ig-action-btn like-btn" aria-label="Like Project">
                            <i data-lucide="heart"></i>
                        </button>
                        <a href="${project.demoUrl}" target="_blank" rel="noopener noreferrer" class="ig-action-btn" aria-label="Source Code">
                            <i data-lucide="code-2"></i>
                        </a>
                        <a href="#contact" class="ig-action-btn" aria-label="Diskusi Proyek">
                            <i data-lucide="send"></i>
                        </a>
                    </div>
                    <button class="ig-action-btn bookmark-btn" aria-label="Simpan Proyek">
                        <i data-lucide="bookmark"></i>
                    </button>
                </div>

                <!-- IG Likes & Caption -->
                <div class="ig-body">
                    <div class="ig-likes"><span class="like-count">${project.likes}</span> suka</div>
                    <p class="ig-caption">
                        <strong>${project.title}</strong> — ${project.description}
                    </p>
                    <div class="ig-hashtags">
                        ${project.tags.map(t => `<span class="ig-tag">#${t.replace(/\s+/g, '')}</span>`).join(' ')}
                    </div>
                </div>
            `;

            projectsGrid.appendChild(postCard);
        });

        if (window.lucide) {
            lucide.createIcons();
        }

        // Animasi staggered masuk dengan GSAP saat filter berubah
        if (typeof gsap !== "undefined") {
            gsap.fromTo(".ig-post-card",
                { opacity: 0, scale: 0.92, x: 30 },
                { opacity: 1, scale: 1, x: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" }
            );
        }

        bindInstagramInteractions();
    }

    // Interaksi Like (Klik & Double-Click Gambar) + Motion Spring
    function bindInstagramInteractions() {
        document.querySelectorAll(".ig-post-card").forEach(card => {
            const likeBtn = card.querySelector(".like-btn");
            const bookmarkBtn = card.querySelector(".bookmark-btn");
            const mediaBox = card.querySelector(".ig-media-box");
            const heartBurst = card.querySelector(".ig-heart-burst");
            const countEl = card.querySelector(".like-count");

            let liked = false;
            let baseLikes = parseInt(countEl.textContent, 10);

            function toggleLike(forceLike = false) {
                if (forceLike && liked) return;
                liked = forceLike ? true : !liked;
                likeBtn.classList.toggle("liked", liked);
                countEl.textContent = liked ? baseLikes + 1 : baseLikes;

                if (window.Motion) {
                    Motion.animate(likeBtn, { scale: [1, 1.35, 1] }, { duration: 0.35 });
                }
            }

            likeBtn.addEventListener("click", () => toggleLike(false));

            bookmarkBtn.addEventListener("click", () => {
                bookmarkBtn.classList.toggle("saved");
                if (window.Motion) {
                    Motion.animate(bookmarkBtn, { scale: [1, 1.25, 1] }, { duration: 0.3 });
                }
            });

            mediaBox.addEventListener("dblclick", () => {
                toggleLike(true);
                heartBurst.classList.add("active");
                setTimeout(() => heartBurst.classList.remove("active"), 700);
            });
        });
    }

    renderProjects("all");

    // Sinkronisasi Semua Tombol Filter (baik di Hero maupun di atas Feed Proyek)
    const allFilterButtons = document.querySelectorAll(".filter-btn");
    allFilterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const filterValue = btn.getAttribute("data-filter");

            allFilterButtons.forEach(b => {
                b.classList.toggle("active", b.getAttribute("data-filter") === filterValue);
            });

            renderProjects(filterValue);

            // Reset posisi scroll horizontal ke kiri
            if (projectsGrid) {
                projectsGrid.scrollTo({ left: 0, behavior: "smooth" });
            }

            // Jika diklik dari Hero, scroll halus menuju section #projects
            if (btn.closest(".hero-bottom-bar")) {
                const projectSection = document.getElementById("projects");
                if (projectSection) {
                    projectSection.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            }
        });
    });

    // Tombol Navigasi Panah Kiri / Kanan Carousel
    const scrollLeftBtn = document.getElementById("scrollLeftBtn");
    const scrollRightBtn = document.getElementById("scrollRightBtn");

    if (scrollLeftBtn && projectsGrid) {
        scrollLeftBtn.addEventListener("click", () => {
            projectsGrid.scrollBy({ left: -380, behavior: "smooth" });
        });
    }

    if (scrollRightBtn && projectsGrid) {
        scrollRightBtn.addEventListener("click", () => {
            projectsGrid.scrollBy({ left: 380, behavior: "smooth" });
        });
    }

    // Drag-to-Scroll dengan Mouse pada Track Horizontal
    if (projectsGrid) {
        let isDown = false;
        let startX;
        let scrollLeft;

        projectsGrid.addEventListener("mousedown", (e) => {
            isDown = true;
            projectsGrid.classList.add("dragging");
            startX = e.pageX - projectsGrid.offsetLeft;
            scrollLeft = projectsGrid.scrollLeft;
        });

        projectsGrid.addEventListener("mouseleave", () => {
            isDown = false;
            projectsGrid.classList.remove("dragging");
        });

        projectsGrid.addEventListener("mouseup", () => {
            isDown = false;
            projectsGrid.classList.remove("dragging");
        });

        projectsGrid.addEventListener("mousemove", (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - projectsGrid.offsetLeft;
            const walk = (x - startX) * 1.6;
            projectsGrid.scrollLeft = scrollLeft - walk;
        });
    }
});