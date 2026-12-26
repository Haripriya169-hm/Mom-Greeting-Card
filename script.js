const inputs = document.querySelectorAll('.photo-input');

inputs.forEach((input) => {
  input.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const card = input.closest('.photo-card');
    const image = card.querySelector('[data-preview]');
    const placeholder = card.querySelector('.placeholder-content');

    image.src = URL.createObjectURL(file);
    image.onload = () => URL.revokeObjectURL(image.src);
    image.classList.add('is-loaded');
    placeholder.classList.add('is-hidden');
  });
});

const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
let pieces = [];
let animationFrame;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function celebrate() {
  resizeCanvas();
  pieces = Array.from({ length: 160 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.25,
    w: 5 + Math.random() * 7,
    h: 3 + Math.random() * 5,
    vx: -2 + Math.random() * 4,
    vy: 2 + Math.random() * 4,
    rotation: Math.random() * Math.PI,
    spin: -0.12 + Math.random() * 0.24,
    color: ['#b93b5a', '#e8a1ad', '#f1cf8b', '#fff4e8', '#7d1f3b'][Math.floor(Math.random() * 5)]
  }));

  cancelAnimationFrame(animationFrame);
  animateConfetti();
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  pieces.forEach((piece) => {
    piece.x += piece.vx;
    piece.y += piece.vy;
    piece.rotation += piece.spin;
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rotation);
    ctx.fillStyle = piece.color;
    ctx.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h);
    ctx.restore();
  });

  pieces = pieces.filter((piece) => piece.y < canvas.height + 30);
  if (pieces.length) animationFrame = requestAnimationFrame(animateConfetti);
  else ctx.clearRect(0, 0, canvas.width, canvas.height);
}

window.addEventListener('resize', resizeCanvas);
document.getElementById('celebrateButton').addEventListener('click', celebrate);

const musicButton = document.getElementById('musicButton');
let audioContext;
let musicTimer;
let isPlaying = false;

const notes = [261.63, 261.63, 293.66, 261.63, 349.23, 329.63, 261.63, 261.63, 293.66, 261.63, 392.00, 349.23];

function playTone(frequency) {
  if (!audioContext) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.12, audioContext.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.42);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.45);
}

function startMusic() {
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  let index = 0;
  playTone(notes[index++]);
  musicTimer = setInterval(() => {
    playTone(notes[index % notes.length]);
    index++;
  }, 500);
}

musicButton.addEventListener('click', () => {
  isPlaying = !isPlaying;
  if (isPlaying) {
    startMusic();
    musicButton.setAttribute('aria-pressed', 'true');
    musicButton.querySelector('.music-label').textContent = 'Pause music';
  } else {
    clearInterval(musicTimer);
    musicButton.setAttribute('aria-pressed', 'false');
    musicButton.querySelector('.music-label').textContent = 'Play music';
  }
});

window.addEventListener('load', () => {
  setTimeout(celebrate, 350);
});

const giftPages = document.querySelectorAll('.gift-page');
const pageDots = document.querySelectorAll('.page-dots button');

function showPage(pageIndex) {
  giftPages.forEach((page) => {
    page.classList.toggle('active-page', Number(page.dataset.page) === Number(pageIndex));
  });
  pageDots.forEach((dot) => {
    dot.classList.toggle('active', Number(dot.dataset.next) === Number(pageIndex));
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (pageIndex === 2) celebrate();
}

document.querySelectorAll('[data-next]').forEach((button) => {
  button.addEventListener('click', () => showPage(button.dataset.next));
});
