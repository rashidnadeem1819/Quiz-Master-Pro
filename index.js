// ===== DOM ELEMENTS =====
const startBtn = document.getElementById("start-btn");
const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const reviewScreen = document.getElementById("review-screen");

const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const progressBar = document.getElementById("progress-bar");
const timeLeftEl = document.getElementById("time-left");

const scorePercentage = document.getElementById("score-percentage");
const correctAnswersEl = document.getElementById("correct-answers");
const wrongAnswersEl = document.getElementById("wrong-answers");
const timeTakenEl = document.getElementById("time-taken");

const feedbackEl = document.getElementById("performance-feedback");
const categoryBreakdownEl = document.getElementById("category-breakdown");

const reviewBtn = document.getElementById("review-btn");
const restartBtn = document.getElementById("restart-btn");
const backToResultsBtn = document.getElementById("back-to-results");
const reviewQuestionsContainer = document.getElementById("review-questions");

const questionCountInput = document.getElementById("question-count");
const increaseQty = document.getElementById("increase-qty");
const decreaseQty = document.getElementById("decrease-qty");

const nextBtn = document.getElementById("next-btn");
const prevBtn = document.getElementById("prev-btn");


// ===== STATE =====
let quizData = [];
let currentIndex = 0;
let score = 0;
let timer;
let timeLeft = 30;
let totalTimeTaken = 0;

let categoryScore = {
  web: 0,
  math: 0,
  gk: 0
};

// ===== EVENTS =====
startBtn.addEventListener("click", startQuiz);
restartBtn.addEventListener("click", resetQuiz);

reviewBtn.addEventListener("click", () => {
  resultScreen.style.display = "none";
  reviewScreen.style.display = "block";
  showReview();
});

backToResultsBtn.addEventListener("click", () => {
  reviewScreen.style.display = "none";
  resultScreen.style.display = "block";
});

increaseQty.addEventListener("click", () => {
  if (+questionCountInput.value < 20) questionCountInput.value++;
});

decreaseQty.addEventListener("click", () => {
  if (+questionCountInput.value > 5) questionCountInput.value--;
});

// ===== START QUIZ =====
function startQuiz() {
  const category = document.getElementById("category").value;
  const difficulty = document.getElementById("difficulty").value;
  const limit = +questionCountInput.value;

  let temp = [];

  for (let cat in questions) {
    if (category !== "all" && cat !== category) continue;

    for (let level in questions[cat]) {
      if (difficulty !== "all" && level !== difficulty) continue;

      questions[cat][level].forEach(q => {
        temp.push({ ...q, category: cat });
      });
    }
  }

  quizData = shuffleArray(temp).slice(0, limit);

  currentIndex = 0;
  score = 0;
  totalTimeTaken = 0;
  categoryScore = { web: 0, math: 0, gk: 0 };

  startScreen.style.display = "none";
  quizScreen.style.display = "block";
  resultScreen.style.display = "none";

  showQuestion();
}

// ===== QUESTION =====
function showQuestion() {
  clearInterval(timer);
  startTimer();

  const q = quizData[currentIndex];
  questionText.innerText = q.question;
  optionsContainer.innerHTML = "";

  shuffleArray([...q.options]).forEach(opt => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.innerText = opt;
    btn.onclick = () => checkAnswer(opt, q);
    optionsContainer.appendChild(btn);
  });

  progressBar.style.width =
    ((currentIndex + 1) / quizData.length) * 100 + "%";
}

// ===== ANSWER =====
function checkAnswer(selected, q) {
  clearInterval(timer);
  totalTimeTaken += 30 - timeLeft;

  if (selected === q.options[q.answer]) {
    score++;
    categoryScore[q.category]++;
  }

  currentIndex++;
  currentIndex < quizData.length ? showQuestion() : showResult();
}

// ===== TIMER =====
function startTimer() {
  timeLeft = 30;
  timeLeftEl.innerText = timeLeft;

  timer = setInterval(() => {
    timeLeft--;
    timeLeftEl.innerText = timeLeft;

    if (timeLeft === 0) {
      clearInterval(timer);
      totalTimeTaken += 30;
      currentIndex++;
      currentIndex < quizData.length ? showQuestion() : showResult();
    }
  }, 1000);
}

// ===== RESULT =====
function showResult() {
  quizScreen.style.display = "none";
  resultScreen.style.display = "block";

  const percent = Math.round((score / quizData.length) * 100);

  scorePercentage.innerText = percent + "%";
  correctAnswersEl.innerText = score;
  wrongAnswersEl.innerText = quizData.length - score;
  timeTakenEl.innerText = totalTimeTaken + "s";

  // PERFORMANCE FEEDBACK (as you asked)
  if (percent > 50) feedbackEl.innerText = "Excellent";
  else if (percent < 10) feedbackEl.innerText = "Poor";
  else feedbackEl.innerText = "Good";

  categoryBreakdownEl.innerHTML = `
    <p>🖥 Web Development: <b>${categoryScore.web}</b></p>
    <p>➗ Mathematics: <b>${categoryScore.math}</b></p>
    <p>🌍 General Knowledge: <b>${categoryScore.gk}</b></p>
  `;
}

// ===== REVIEW =====
function showReview() {
  reviewQuestionsContainer.innerHTML = "";

  quizData.forEach((q, i) => {
    const div = document.createElement("div");
    div.innerHTML = `
      <p><b>Q${i + 1}:</b> ${q.question}</p>
      <p>Correct Answer: ${q.options[q.answer]}</p>
      <hr>
    `;
    reviewQuestionsContainer.appendChild(div);
  });
}

// ===== RESET =====
function resetQuiz() {
  clearInterval(timer);
  startScreen.style.display = "block";
  quizScreen.style.display = "none";
  resultScreen.style.display = "none";
  reviewScreen.style.display = "none";
  progressBar.style.width = "0%";
}

// ===== SHUFFLE =====
function shuffleArray(arr) {
  return arr.sort(() => Math.random() - 0.5);
}

function goToNextQuestion() {
  currentIndex++;

  if (currentIndex < quizData.length) {
    showQuestion();
  } else {
    showResult();
  }
}

nextBtn.addEventListener("click", () => {
  clearInterval(timer);
  totalTimeTaken += 30 - timeLeft;
  goToNextQuestion();
});

