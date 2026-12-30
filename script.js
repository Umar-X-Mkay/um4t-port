import * as THREE from 'three';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const reducedMotion = () => prefersReducedMotion.matches;

// =========================================================
// 1. PORTRAIT FALLBACK HANDLER (Preserves user's real photo)
// =========================================================
document.querySelectorAll('img[data-portrait="umar"]').forEach((img) => {
  const showFallback = () => {
    img.style.display = 'none';
    const fallback = img.parentElement.querySelector('.portrait-fallback');
    if (fallback) fallback.hidden = false;
  };
  img.addEventListener('error', showFallback);
  if (img.complete && img.naturalWidth === 0) {
    showFallback();
  }
});

// =========================================================
// 2. CINEMATIC PRELOADER & HERO REVEAL
// =========================================================
const preloader = document.getElementById('preloader');
const preloaderBar = document.getElementById('preloader-bar');
const preloaderPercent = document.getElementById('preloader-percent');

function runPreloader() {
  const progress = { value: 0 };
  if (reducedMotion() || typeof gsap === 'undefined') {
    if (preloader) preloader.style.display = 'none';
    return;
  }

  gsap.to(progress, {
    value: 100,
    duration: 0.7,
    ease: 'power2.inOut',
    onUpdate: () => {
      const pct = Math.round(progress.value);
      if (preloaderBar) preloaderBar.style.width = `${pct}%`;
      if (preloaderPercent) preloaderPercent.textContent = `${pct}%`;
    },
    onComplete: () => {
      gsap.to(preloader, {
        yPercent: -100,
        duration: 0.55,
        ease: 'power4.inOut',
        onComplete: () => {
          if (preloader) preloader.style.display = 'none';
        }
      });

      gsap.from('.reveal-hero', {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.25
      });
    }
  });
}

runPreloader();

// =========================================================
// 3. NAVIGATION, MOBILE MENU & CURSOR GLOW
// =========================================================
const navbar = document.getElementById('navbar');
const menuToggle = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');
const cursorGlow = document.getElementById('cursor-glow');

window.addEventListener('scroll', () => {
  if (!navbar) return;
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

function toggleMobileMenu(forceClose = false) {
  if (!menuToggle || !mobileMenu) return;
  const shouldOpen = forceClose ? false : !mobileMenu.classList.contains('open');
  menuToggle.classList.toggle('open', shouldOpen);
  mobileMenu.classList.toggle('open', shouldOpen);
  menuToggle.setAttribute('aria-expanded', String(shouldOpen));
  mobileMenu.setAttribute('aria-hidden', String(!shouldOpen));
  mobileMenu.inert = !shouldOpen;
  document.body.style.overflow = shouldOpen ? 'hidden' : '';
  if (shouldOpen) {
    mobileMenu.querySelector('.mobile-link')?.focus();
  } else if (forceClose && document.activeElement?.closest?.('#mobile-menu')) {
    menuToggle.focus();
  }
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobileMenu?.classList.contains('open')) {
    toggleMobileMenu(true);
    menuToggle?.focus();
  }
});

if (menuToggle) {
  menuToggle.addEventListener('click', () => toggleMobileMenu());
}

document.querySelectorAll('.mobile-link, .mobile-cta').forEach((link) => {
  link.addEventListener('click', () => toggleMobileMenu(true));
});

// Active nav link on scroll
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  },
  { rootMargin: '-40% 0px -50% 0px' }
);

sections.forEach((sec) => sectionObserver.observe(sec));

// Subtle cursor glow
if (cursorGlow && !reducedMotion() && window.matchMedia('(hover: hover)').matches) {
  window.addEventListener('pointermove', (e) => {
    cursorGlow.style.left = `${e.clientX}px`;
    cursorGlow.style.top = `${e.clientY}px`;
  }, { passive: true });
}

// =========================================================
// 4. THREE.JS 3D SCENE (Rings, Particles, Floating Geo + GLB)
// =========================================================
function initThreeScene() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const isMobile = window.innerWidth < 768;
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    45,
    canvas.clientWidth / Math.max(canvas.clientHeight, 1),
    0.1,
    100
  );
  camera.position.set(0, 0.2, isMobile ? 8.5 : 6.8);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !isMobile,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  // Cinematic Gold & Rim Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
  scene.add(ambientLight);

  const goldKeyLight = new THREE.DirectionalLight(0xf2cc78, 2.4);
  goldKeyLight.position.set(4, 5, 5);
  scene.add(goldKeyLight);

  const warmRimLight = new THREE.PointLight(0xd6a84f, 3.0, 18);
  warmRimLight.position.set(-4, -2, 3);
  scene.add(warmRimLight);

  const coolFillLight = new THREE.PointLight(0xffffff, 0.9, 16);
  coolFillLight.position.set(2, -4, 4);
  scene.add(coolFillLight);

  // Materials
  const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xd6a84f,
    metalness: 0.88,
    roughness: 0.22
  });

  const brightGoldMaterial = new THREE.MeshStandardMaterial({
    color: 0xf2cc78,
    metalness: 0.92,
    roughness: 0.16
  });

  const marbleMaterial = new THREE.MeshStandardMaterial({
    color: 0xe8e4dc,
    metalness: 0.08,
    roughness: 0.35
  });

  // Main Interactive Group
  const heroGroup = new THREE.Group();
  heroGroup.position.set(isMobile ? 0 : 1.75, 0, 0);
  scene.add(heroGroup);

  // Metallic Gold 3D Orbital Rings
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.018, 16, 120),
    goldMaterial
  );
  ring1.rotation.set(Math.PI / 3, 0.2, 0);
  heroGroup.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.75, 0.012, 16, 120),
    brightGoldMaterial
  );
  ring2.rotation.set(-Math.PI / 4, 0.5, 0.4);
  heroGroup.add(ring2);

  // Floating 3D Geometric Objects
  const floatingObjects = [];

  const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), brightGoldMaterial);
  ico.position.set(-2.5, 1.4, 0.6);
  heroGroup.add(ico);
  floatingObjects.push({ mesh: ico, baseY: 1.4, speed: 1.1, phase: 0 });

  const octa = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), goldMaterial);
  octa.position.set(2.3, -1.35, 0.4);
  heroGroup.add(octa);
  floatingObjects.push({ mesh: octa, baseY: -1.35, speed: 1.4, phase: 1.5 });

  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.18, 0.05, 80, 12), goldMaterial);
  knot.position.set(-2.2, -1.45, -0.4);
  heroGroup.add(knot);
  floatingObjects.push({ mesh: knot, baseY: -1.45, speed: 0.9, phase: 2.7 });

  // Decorative procedural marble sculpture (no external model to load).
  const sculptureGroup = new THREE.Group();
  sculptureGroup.position.set(isMobile ? 1.15 : 3.55, -1.15, -0.9);
  scene.add(sculptureGroup);

  function buildProceduralMarbleSculpture() {
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.46, 0.5, 32),
      goldMaterial
    );
    pedestal.position.y = -0.55;
    sculptureGroup.add(pedestal);

    // Classical Lathe bust silhouette
    const points = [
      new THREE.Vector2(0.0, -0.3),
      new THREE.Vector2(0.34, -0.3),
      new THREE.Vector2(0.38, -0.05),
      new THREE.Vector2(0.15, 0.12),
      new THREE.Vector2(0.13, 0.25),
      new THREE.Vector2(0.24, 0.42),
      new THREE.Vector2(0.22, 0.62),
      new THREE.Vector2(0.0, 0.72)
    ];
    const bust = new THREE.Mesh(new THREE.LatheGeometry(points, 36), marbleMaterial);
    sculptureGroup.add(bust);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.012, 12, 64),
      brightGoldMaterial
    );
    halo.position.y = 0.42;
    halo.rotation.x = Math.PI / 5;
    sculptureGroup.add(halo);
  }

  buildProceduralMarbleSculpture();

  // Golden Particle Field
  const particleCount = isMobile ? 110 : 320;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const particleMat = new THREE.PointsMaterial({
    color: 0xf2cc78,
    size: isMobile ? 0.035 : 0.042,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Mouse Parallax
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const portraitStage = document.getElementById('hero-portrait-stage');

  window.addEventListener('pointermove', (e) => {
    pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  // Resize
  window.addEventListener('resize', () => {
    const w = canvas.clientWidth;
    const h = Math.max(canvas.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });

  // Animation Loop
  const clock = new THREE.Clock();
  let rafId = null;
  let heroVisible = true;

  function animate() {
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    pointer.x += (pointer.targetX - pointer.x) * 0.05;
    pointer.y += (pointer.targetY - pointer.y) * 0.05;

    ring1.rotation.z = t * 0.16;
    ring1.rotation.x = Math.PI / 3 + pointer.y * 0.15;
    ring2.rotation.z = -t * 0.12;
    ring2.rotation.y = 0.5 + pointer.x * 0.2;

    floatingObjects.forEach((item) => {
      item.mesh.rotation.x = t * 0.5 * item.speed;
      item.mesh.rotation.y = t * 0.6 * item.speed;
      item.mesh.position.y = item.baseY + Math.sin(t * item.speed + item.phase) * 0.18;
    });

    sculptureGroup.rotation.y = t * 0.28 + pointer.x * 0.25;
    sculptureGroup.position.y = -1.15 + Math.sin(t * 0.9) * 0.08;

    particles.rotation.y = t * 0.025 + pointer.x * 0.06;
    particles.rotation.x = pointer.y * 0.04;

    camera.position.x = pointer.x * 0.35;
    camera.position.y = 0.2 + pointer.y * 0.25;
    camera.lookAt(0, 0, 0);

    if (portraitStage && window.innerWidth >= 1024) {
      portraitStage.style.transform = `perspective(1000px) rotateY(${pointer.x * 5}deg) rotateX(${pointer.y * 5}deg)`;
    }

    renderer.render(scene, camera);
  }

  function startRendering() {
    if (rafId === null && heroVisible && !document.hidden) animate();
  }
  function stopRendering() {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
  }

  const heroSection = document.getElementById('home');
  if (heroSection && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible) startRendering();
        else stopRendering();
      },
      { threshold: 0.02 }
    ).observe(heroSection);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopRendering();
    else startRendering();
  });

  startRendering();
}

if (!reducedMotion()) initThreeScene();

// =========================================================
// 5. GSAP SCROLLTRIGGER & ANIMATED SKILL RINGS
// =========================================================
function setSkillRingsFinal() {
  const circumference = 2 * Math.PI * 68;
  document.querySelectorAll('.skill-card').forEach((card) => {
    const percent = Number(card.dataset.percent || 0);
    const ring = card.querySelector('.ring-progress');
    const numEl = card.querySelector('.skill-number');
    if (ring) ring.style.strokeDashoffset = String(circumference * (1 - percent / 100));
    if (numEl) numEl.textContent = String(percent);
  });
}

if (!reducedMotion() && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);

  // Generic section element reveals
  gsap.utils.toArray('.reveal-up').forEach((el) => {
    gsap.from(el, {
      y: 40,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 86%',
        once: true
      }
    });
  });

  // Circular Skills Animation (HTML 93%, CSS 90%, JavaScript 87%)
  const circumference = 2 * Math.PI * 68; // ~427.256

  document.querySelectorAll('.skill-card').forEach((card) => {
    const percent = Number(card.dataset.percent || 0);
    const ring = card.querySelector('.ring-progress');
    const numEl = card.querySelector('.skill-number');
    const targetOffset = circumference * (1 - percent / 100);
    const counter = { val: 0 };

    ScrollTrigger.create({
      trigger: card,
      start: 'top 84%',
      once: true,
      onEnter: () => {
        if (ring) {
          gsap.to(ring, {
            strokeDashoffset: targetOffset,
            duration: 1.6,
            ease: 'power3.out'
          });
        }
        if (numEl) {
          gsap.to(counter, {
            val: percent,
            duration: 1.6,
            ease: 'power3.out',
            onUpdate: () => {
              numEl.textContent = Math.round(counter.val);
            }
          });
        }
      }
    });
  });

  // Magnetic Buttons
  if (!reducedMotion() && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        gsap.to(btn, { x: x * 0.22, y: y * 0.22, duration: 0.3, ease: 'power2.out' });
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.5)' });
      });
    });
  }
} else {
  // Reduced motion or CDN failure: show final states immediately.
  setSkillRingsFinal();
}

// =========================================================
// 6. PROJECT PREVIEW MODAL (Concept Showcases)
// =========================================================
const projectData = {
  evo: {
    category: 'CONCEPT 01 — AUTOMOTIVE (CONCEPT SHOWCASE)',
    title: 'Lancer Evolution X Experience',
    image: 'https://images.unsplash.com/photo-1558199099-ab7fa8a61cb4?auto=format&fit=crop&w=1400&q=85',
    description:
      'A dark, cinematic automotive concept showcase built to highlight the aggressive silhouette and performance heritage of the Mitsubishi Lancer Evolution X.',
    highlights: [
      'Concept showcase (not a completed client project)',
      'Full-bleed automotive photography with metallic gold accents',
      'Smooth GSAP reveal choreography and responsive editorial grid'
    ]
  },
  pakistan: {
    category: 'CONCEPT 02 — TRAVEL (CONCEPT SHOWCASE)',
    title: 'Explore Pakistan',
    image: 'https://images.unsplash.com/photo-1632133914376-83306e8f6eb1?auto=format&fit=crop&w=1400&q=85',
    description:
      'An editorial travel concept celebrating Pakistan’s northern wonders—Hunza Valley, Skardu, and the Karakoram peaks—through immersive landscape photography.',
    highlights: [
      'Concept showcase (not a completed client project)',
      'High-resolution mountain photography with atmospheric dark framing',
      'Scroll-triggered destination storytelling and fluid mobile layout'
    ]
  },
  audio: {
    category: 'CONCEPT 03 — PRODUCT SHOWCASE (CONCEPT SHOWCASE)',
    title: 'Premium Audio Experience',
    image: 'https://images.unsplash.com/photo-1607456803676-73f1a361f662?auto=format&fit=crop&w=1400&q=85',
    description:
      'A luxury flagship headphone product showcase crafted with obsidian surfaces, glassmorphism cards, and warm metallic gold motion.',
    highlights: [
      'Concept showcase (not a completed client project)',
      'Studio headphone photography with golden hover lighting',
      'Clean interactive product presentation built with HTML, CSS & JS'
    ]
  }
};

const modal = document.getElementById('project-modal');
const modalClose = document.getElementById('modal-close');
const modalImg = document.getElementById('modal-image');
const modalCategory = document.getElementById('modal-category');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-description');
const modalHighlights = document.getElementById('modal-highlights');

let lastModalTrigger = null;

function openProjectModal(id, trigger = null) {
  const data = projectData[id];
  if (!data || !modal) return;
  lastModalTrigger = trigger || document.activeElement;
  modalImg.src = data.image;
  modalImg.alt = data.title;
  modalCategory.textContent = data.category;
  modalTitle.textContent = data.title;
  modalDesc.textContent = data.description;
  modalHighlights.innerHTML = data.highlights.map((h) => `<li>${h}</li>`).join('');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  modal.inert = false;
  document.body.style.overflow = 'hidden';
  modalClose?.focus();
}

function closeProjectModal() {
  if (!modal || !modal.classList.contains('open')) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  modal.inert = true;
  document.body.style.overflow = '';
  if (lastModalTrigger && document.contains(lastModalTrigger)) lastModalTrigger.focus();
  lastModalTrigger = null;
}

// Keep Tab focus inside the open modal.
if (modal) {
  modal.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !modal.classList.contains('open')) return;
    const focusable = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
}

document.querySelectorAll('.view-project-btn').forEach((btn) => {
  btn.addEventListener('click', () => openProjectModal(btn.dataset.projectId, btn));
});

if (modalClose) modalClose.addEventListener('click', closeProjectModal);
if (modal) {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeProjectModal();
  });
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeProjectModal();
});

// =========================================================
// 7. CONTACT FORM VALIDATION & SUBMISSION
// =========================================================
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

// Optional: Add your Formspree endpoint here (e.g. "https://formspree.io/f/your-form-id")
const FORM_ENDPOINT = '';

if (contactForm) {
  contactForm.querySelectorAll('input, textarea').forEach((field) => {
    field.addEventListener('input', () => {
      field.setAttribute('aria-invalid', 'false');
      const errEl = document.getElementById(`error-${field.id}`);
      if (errEl) errEl.textContent = '';
    });
  });

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const subject = document.getElementById('subject');
    const message = document.getElementById('message');

    const errors = {
      name: '',
      email: '',
      subject: '',
      message: ''
    };

    if (!name.value.trim() || name.value.trim().length < 2) {
      errors.name = 'Please enter your name (at least 2 characters).';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!subject.value.trim() || subject.value.trim().length < 3) {
      errors.subject = 'Please enter a subject.';
    }
    if (!message.value.trim() || message.value.trim().length < 10) {
      errors.message = 'Please enter a message (at least 10 characters).';
    }

    let hasError = false;
    let firstInvalid = null;
    Object.keys(errors).forEach((key) => {
      const errEl = document.getElementById(`error-${key}`);
      const field = document.getElementById(key);
      if (errEl) errEl.textContent = errors[key];
      if (field) field.setAttribute('aria-invalid', String(Boolean(errors[key])));
      if (errors[key]) {
        hasError = true;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (hasError) {
      formStatus.className = 'form-status error';
      formStatus.textContent = 'Please fix the highlighted fields above.';
      firstInvalid?.focus();
      return;
    }

    if (FORM_ENDPOINT) {
      try {
        formStatus.className = 'form-status';
        formStatus.textContent = 'Sending message...';
        const res = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: name.value.trim(),
            email: email.value.trim(),
            subject: subject.value.trim(),
            message: message.value.trim()
          })
        });
        if (!res.ok) throw new Error('Submission failed');
        formStatus.className = 'form-status success';
        formStatus.textContent = 'Thank you! Your message has been sent to Umar Farooq.';
        contactForm.reset();
      } catch {
        formStatus.className = 'form-status error';
        formStatus.textContent = 'Could not send via endpoint. Please email umarfarooq65pk@gmail.com directly.';
      }
    } else {
      // Documented mailto fallback when no backend endpoint is configured
      const mailtoUrl = `mailto:umarfarooq65pk@gmail.com?subject=${encodeURIComponent(
        `[Portfolio] ${subject.value.trim()}`
      )}&body=${encodeURIComponent(
        `Name: ${name.value.trim()}\nEmail: ${email.value.trim()}\n\n${message.value.trim()}`
      )}`;
      window.location.href = mailtoUrl;
      formStatus.className = 'form-status success';
      formStatus.textContent = 'Opening your email app with the message pre-filled — press Send there to deliver it.';
      contactForm.reset();
    }
  });
}
