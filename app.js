// app.js — Spinning 3D cube (CSS) + Motion One path animation
// This file only contains the JS needed for the path animation.
// The cube spins via CSS; JS respects prefers-reduced-motion.

const Motion = window.Motion || {};
const { animate, createMotionPath } = Motion;

// Respect reduced motion
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Path animation: move .car along #track
if (!prefersReduced && typeof animate === 'function' && typeof createMotionPath === 'function') {
  try {
    animate('.car', {
      ...createMotionPath('#track'),
      rotate: 'auto' // orient to path direction
    }, {
      duration: 5000,
      easing: 'linear',
      iterations: Infinity
    });
  } catch (err) {
    // If helpers are unavailable, fallback to a simple JS-driven motion along path
    console.warn('Motion One helpers unavailable; falling back to manual path follow.', err);
    fallbackPathFollow();
  }
} else if (!prefersReduced) {
  // If Motion One not loaded but reduced-motion not requested, use fallback
  fallbackPathFollow();
}

// Fallback: approximate path-follow by sampling the SVG path and moving the circle
function fallbackPathFollow() {
  const svg = document.querySelector('.path-svg');
  const path = svg && svg.querySelector('#track');
  const car = svg && svg.querySelector('.car');
  if (!path || !car) return;

  const pathLength = path.getTotalLength();
  let start = null;
  const duration = 5000;

  function step(timestamp) {
    if (!start) start = timestamp;
    const elapsed = (timestamp - start) % duration;
    const t = elapsed / duration; // 0..1
    const point = path.getPointAtLength(t * pathLength);
    car.setAttribute('cx', point.x);
    car.setAttribute('cy', point.y);
    // rotate to path tangent
    const ahead = path.getPointAtLength(Math.min(t * pathLength + 1, pathLength));
    const angle = Math.atan2(ahead.y - point.y, ahead.x - point.x) * (180 / Math.PI);
    car.setAttribute('transform', `rotate(${angle} ${point.x} ${point.y})`);
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
