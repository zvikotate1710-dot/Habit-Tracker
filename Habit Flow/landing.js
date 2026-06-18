/* landing.js — scroll reveal */
document.addEventListener('DOMContentLoaded', () => {
  const targets = document.querySelectorAll('.step-card, .feature-card, .strip-stat');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        e.target.style.opacity = '0';
        e.target.style.transform = 'translateY(20px)';
        e.target.style.transition = `opacity 0.5s ease ${i * 0.08}s, transform 0.5s ease ${i * 0.08}s`;
        requestAnimationFrame(() => {
          e.target.style.opacity = '1';
          e.target.style.transform = 'translateY(0)';
        });
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  targets.forEach(t => io.observe(t));
});
