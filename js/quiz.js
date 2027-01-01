const params = new URLSearchParams(location.search);
const chapterId = Number(params.get('chapter'));
const chapter = CHAPTERS.find(c => c.id === chapterId);

if (!chapter) {
  document.getElementById('quiz-container').innerHTML = '<p>Chapter not found.</p>';
} else {
  startQuiz(chapter);
}

let timeLeft = 600; // 10 minutes in seconds
let timerInterval;
let answers = {};

function startQuiz(ch) {
  document.getElementById('quiz-title').textContent = ch.title;

  // Render 25 questions
  const container = document.getElementById('quiz-container');
  container.innerHTML = ch.questions.map((q, i) => `
    <div class="question" data-index="${i}">
      <p><strong>Q${i + 1}.</strong> ${q.q}</p>
      ${q.options.map((opt, j) => `
        <label>
          <input type="radio" name="q${i}" value="${j}">
          ${opt}
        </label>
      `).join('')}
    </div>
  `).join('') + `<button id="submit-quiz" class="btn">Submit Quiz</button>`;

  // Start timer
  timerInterval = setInterval(() => {
    timeLeft--;
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    document.getElementById('timer').textContent = `${m}:${s.toString().padStart(2, '0')}`;
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      submitQuiz(ch, true);
    }
  }, 1000);

  document.getElementById('submit-quiz').addEventListener('click', () => {
    clearInterval(timerInterval);
    submitQuiz(ch, false);
  });
}

function submitQuiz(ch, timedOut) {
  // Collect answers
  const answers = {};
  ch.questions.forEach((_, i) => {
    const selected = document.querySelector(`input[name="q${i}"]:checked`);
    answers[i] = selected ? Number(selected.value) : -1;
  });

  // Score
  let correct = 0;
  const wrong = [];
  ch.questions.forEach((q, i) => {
    if (answers[i] === q.answer) correct++;
    else wrong.push({ index: i, question: q, selected: answers[i] });
  });

  const score = Math.round((correct / ch.questions.length) * 100);

  // Save progress
  const p = getProgress();
  p.scores[ch.id] = Math.max(p.scores[ch.id] || 0, score);
  if (score >= 75 && ch.id < CHAPTERS.length) {
    if (!p.unlocked.includes(ch.id + 1)) p.unlocked.push(ch.id + 1);
  }
  saveProgress(p);

  // Show results
  showResults(ch, score, correct, wrong, timedOut);
}

function showResults(ch, score, correct, wrong, timedOut) {
  const container = document.getElementById('quiz-container');
  const passed = score >= 75;

  container.innerHTML = `
    <div class="result">
      <h2>${passed ? '🎉 Passed!' : '❌ Not quite'}</h2>
      ${timedOut ? '<p>⏰ Time is up!</p>' : ''}
      <p>Score: <strong>${score}%</strong> (${correct}/${ch.questions.length})</p>
      ${passed
        ? `<p>Chapter ${ch.id + 1} is now unlocked!</p>
           <a class="btn" href="index.html">Back to chapters</a>`
        : `<p>You need 75% to unlock the next chapter. Review the wrong answers below, then retake.</p>
           <a class="btn" href="index.html">Back to chapters</a>
           <button class="btn" onclick="location.reload()">Retake Quiz</button>`}

      <h3>Review wrong answers</h3>
      ${wrong.length === 0 ? '<p>Perfect — no wrong answers!</p>' : wrong.map(w => `
        <div class="review-item">
          <p><strong>Q${w.index + 1}:</strong> ${w.question.q}</p>
          <p>Your answer: <span class="wrong">${w.selected === -1 ? 'Not answered' : w.question.options[w.selected]}</span></p>
          <p>Correct answer: <span class="correct">${w.question.options[w.question.answer]}</span></p>
        </div>
      `).join('')}

      <h3>Watch the chapter video</h3>
      <div class="videos">
        <iframe width="100%" height="315"
          src="https://www.youtube.com/embed/${ch.videoYoutube}"
          allowfullscreen></iframe>
        <!-- TikTok / Facebook embeds can be added here -->
      </div>
    </div>
  `;
}

// getProgress / saveProgress copied from app.js (or import as module)
