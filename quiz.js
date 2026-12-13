const REGION = document.body.dataset.region;

const TOTAL_QUESTIONS = 20;

const quizArea = document.getElementById("quiz-area");

let questions = [];
let currentQuestion = 0;
let userAnswers = {};


// Load questions from Supabase
async function loadQuestions() {

  quizArea.innerHTML = `
    <p>Loading questions...</p>
  `;

  const { data, error } = await supabaseClient.rpc(
    "get_random_questions",
    {
      p_region: REGION,
      p_limit: TOTAL_QUESTIONS
    }
  );

  if (error) {
    console.error(error);

    quizArea.innerHTML = `
      <p class="error-message">
        Unable to load questions. Please try again.
      </p>
    `;

    return;
  }

  if (!data || data.length === 0) {
    quizArea.innerHTML = `
      <p>No questions available for this region yet.</p>
    `;

    return;
  }

  questions = data;
  currentQuestion = 0;
  userAnswers = {};

  showQuestion();
}


// Display current question
function showQuestion() {

  const question = questions[currentQuestion];

  const options = [
    question.option_a,
    question.option_b,
    question.option_c,
    question.option_d
  ];

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  quizArea.innerHTML = `
    <div class="quiz-top">
      <span>
        Question ${currentQuestion + 1} of ${questions.length}
      </span>

      <span>
        ${Math.round(progress)}%
      </span>
    </div>

    <div class="progress-track">
      <div
        class="progress-bar"
        style="width: ${progress}%"
      ></div>
    </div>

    <div class="question-card">

      <p class="question-number">
        QUESTION ${currentQuestion + 1}
      </p>

      <h2 class="question-text" id="question-text"></h2>

      <div id="options-container"></div>

    </div>

    <div class="quiz-actions">
      <button class="quiz-btn" id="next-btn">
        ${currentQuestion === questions.length - 1
          ? "Submit Quiz"
          : "Next Question →"}
      </button>
    </div>
  `;

  document.getElementById("question-text").textContent =
    question.question;

  const optionsContainer =
    document.getElementById("options-container");

  options.forEach((option, index) => {

    const optionButton = document.createElement("button");

    optionButton.className = "option";
    optionButton.textContent =
      `${String.fromCharCode(65 + index)}. ${option}`;

    if (userAnswers[currentQuestion] === option) {
      optionButton.classList.add("selected");
    }

    optionButton.addEventListener("click", () => {

      userAnswers[currentQuestion] = option;

      document.querySelectorAll(".option").forEach(button => {
        button.classList.remove("selected");
      });

      optionButton.classList.add("selected");

    });

    optionsContainer.appendChild(optionButton);

  });

  document.getElementById("next-btn").addEventListener("click", () => {

    if (currentQuestion < questions.length - 1) {

      currentQuestion++;
      showQuestion();

    } else {

      showResult();

    }

  });

}


// Calculate and display result
function showResult() {

  let score = 0;

  questions.forEach((question, index) => {

    if (
      userAnswers[index] &&
      userAnswers[index] === question.answer
    ) {
      score++;
    }

  });

  const percentage = Math.round(
    (score / questions.length) * 100
  );

  quizArea.innerHTML = `
    <div class="result-card">

      <h2>Quiz Completed!</h2>

      <p>Your Score</p>

      <div class="result-score">
        ${score} / ${questions.length}
      </div>

      <p>${percentage}% correct</p>

      <button class="quiz-btn" id="restart-btn">
        Try Another 20 Questions
      </button>

      <a href="index.html" class="nav-back">
        Back to regions
      </a>

    </div>
  `;

  document.getElementById("restart-btn").addEventListener(
    "click",
    loadQuestions
  );

}


// Start the quiz
loadQuestions();
