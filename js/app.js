// ========== Progress storage (localStorage, no login) ==========
const STORAGE_KEY = 'wtw_progress';

function getProgress() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : { scores: {}, unlocked: [1], points: 0 };
}

function saveProgress(p) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

// ========== Unlock logic ==========
// Rule: Chapter 1 unlocked by default; later chapters need previous score >= 75%
// or unlocked via task (watch ad / share / pay with Paystack)
function isChapterUnlocked(chapterId, progress) {
  if (chapterId === 1) return true;
  if (progress.unlocked.includes(chapterId)) return true;
  const prevScore = progress.scores[chapterId - 1];
  return prevScore !== undefined && prevScore >= 75;
}

// ========== Render chapter list ==========
function renderChapters() {
  const progress = getProgress();
  const list = document.getElementById('chapter-list');
  list.innerHTML = '';

  CHAPTERS.forEach(ch => {
    const unlocked = isChapterUnlocked(ch.id, progress);
    const score = progress.scores[ch.id];

    const card = document.createElement('div');
    card.className = 'chapter-card' + (unlocked ? '' : ' locked');
    card.innerHTML = `
      <h3>${ch.title}</h3>
      <p class="summary">${ch.summary}</p>
      <p class="status">
        ${unlocked
          ? (score !== undefined ? `Best score: ${score}%` : 'Unlocked — take the quiz')
          : '🔒 Locked — score 75% on the previous chapter or complete a task'}
      </p>
      ${unlocked
        ? `<a class="btn" href="quiz.html?chapter=${ch.id}">Start Quiz (25 Q · 10 min)</a>`
        : `<button class="btn unlock-btn" data-id="${ch.id}">Unlock Chapter ${ch.id}</button>`}
    `;
    list.appendChild(card);
  });

  // Bind unlock buttons
  document.querySelectorAll('.unlock-btn').forEach(btn => {
    btn.addEventListener('click', () => openUnlockModal(Number(btn.dataset.id)));
  });
}

// ========== Unlock modal (task options) ==========
function openUnlockModal(chapterId) {
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content">
      <h3>Unlock Chapter ${chapterId}</h3>
      <p>Choose a task to unlock this chapter:</p>
      <button id="task-ad">Watch an ad (free)</button>
      <button id="task-share">Share the website</button>
      <button id="task-pay">Pay with Paystack (₦100)</button>
      <button id="task-close">Cancel</button>
    </div>
  `;
  document.body.appendChild(modal);

  document.getElementById('task-ad').onclick = () => {
    // Placeholder: integrate ad SDK here
    unlockChapter(chapterId);
    modal.remove();
  };
  document.getElementById('task-share').onclick = () => {
    navigator.share?.({ title: 'Wounds to Wings Quiz', url: location.href });
    unlockChapter(chapterId);
    modal.remove();
  };
  document.getElementById('task-pay').onclick = () => {
    payWithPaystack(chapterId, modal);
  };
  document.getElementById('task-close').onclick = () => modal.remove();
}

function unlockChapter(chapterId) {
  const p = getProgress();
  if (!p.unlocked.includes(chapterId)) p.unlocked.push(chapterId);
  saveProgress(p);
  renderChapters();
}

// ========== Init ==========
renderChapters();
