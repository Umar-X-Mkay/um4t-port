(function () {
  document.getElementById('year').textContent = new Date().getFullYear();
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || typeof gsap === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero-copy > *', { y: 44, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out' });
  gsap.from('.portrait', { y: 60, opacity: 0, rotate: 5, duration: 1.2, delay: 0.25, ease: 'power3.out' });
  gsap.utils.toArray('.section .reveal, .contact.reveal').forEach(function (el) {
    gsap.from(el, {
      y: 46, opacity: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });
  // Subtle portrait tilt following the pointer (desktop only)
  var portrait = document.querySelector('.portrait');
  if (portrait && window.matchMedia('(pointer:fine)').matches) {
    portrait.addEventListener('pointermove', function (e) {
      var r = portrait.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(portrait, { rotateY: x * 7, rotateX: -y * 7, rotate: 1.6, duration: 0.5, transformPerspective: 900 });
    });
    portrait.addEventListener('pointerleave', function () {
      gsap.to(portrait, { rotateY: 0, rotateX: 0, rotate: 1.6, duration: 0.7 });
    });
  }
})();
