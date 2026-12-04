import { SCENARIO_CONCEPTS } from './scenarios.data.js';

const gridEl = document.getElementById('gallery-grid');
const filterBtns = Array.from(document.querySelectorAll('[data-filter]'));
const lightboxEl = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxTitle = document.getElementById('lightbox-title');
const lightboxCaption = document.getElementById('lightbox-caption');
const prevBtn = document.getElementById('lightbox-prev');
const nextBtn = document.getElementById('lightbox-next');
const closeBtn = document.getElementById('lightbox-close');

let activeFilter = 'all';
let visibleConcepts = [...SCENARIO_CONCEPTS];
let activeIndex = 0;

function renderGallery() {
  visibleConcepts =
    activeFilter === 'all'
      ? [...SCENARIO_CONCEPTS]
      : SCENARIO_CONCEPTS.filter((item) => item.cameraKey === activeFilter);

  gridEl.innerHTML = '';

  visibleConcepts.forEach((concept, index) => {
    const card = document.createElement('article');
    card.className = 'concept-card';
    card.innerHTML = `
      <button type="button" class="concept-thumb-btn" aria-label="Ampliar ${concept.title}">
        <img src="${concept.file}" alt="${concept.title}" loading="lazy" />
        <span class="zoom-hint">Clic para ampliar</span>
      </button>
      <div class="concept-body">
        <div class="badges">
          <span class="badge">${concept.styleTag}</span>
          <span class="badge badge--camera">${concept.cameraLabel}</span>
        </div>
        <h2>${concept.title}</h2>
        <p>${concept.summary}</p>
        <p class="concept-pros">${concept.pros}</p>
      </div>
    `;

    card.querySelector('.concept-thumb-btn').addEventListener('click', () => {
      openLightbox(index);
    });

    gridEl.appendChild(card);
  });
}

function updateLightbox() {
  const item = visibleConcepts[activeIndex];
  if (!item) return;
  lightboxImg.src = item.file;
  lightboxImg.alt = item.title;
  lightboxTitle.textContent = `${item.title} — ${item.cameraLabel}`;
  lightboxCaption.textContent = `${item.summary} ${item.pros}`;
}

function openLightbox(index) {
  activeIndex = index;
  updateLightbox();
  lightboxEl.hidden = false;
}

function closeLightbox() {
  lightboxEl.hidden = true;
}

function stepLightbox(delta) {
  if (!visibleConcepts.length) return;
  activeIndex = (activeIndex + delta + visibleConcepts.length) % visibleConcepts.length;
  updateLightbox();
}

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    activeFilter = btn.dataset.filter || 'all';
    filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    renderGallery();
  });
});

prevBtn.addEventListener('click', () => stepLightbox(-1));
nextBtn.addEventListener('click', () => stepLightbox(1));
closeBtn.addEventListener('click', closeLightbox);

lightboxEl.addEventListener('click', (event) => {
  if (event.target === lightboxEl) closeLightbox();
});

window.addEventListener('keydown', (event) => {
  if (lightboxEl.hidden) return;
  if (event.key === 'Escape') closeLightbox();
  if (event.key === 'ArrowLeft') stepLightbox(-1);
  if (event.key === 'ArrowRight') stepLightbox(1);
});

renderGallery();
