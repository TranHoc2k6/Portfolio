/* Quiz logic only: no animation or DOM here. */
// Easy sums only: addition of 1–10, and taking 1–10 away from 2–20.
const QUESTIONS = [];
function addQuestion(a, sign, b) {
  const answer = sign === "+" ? a + b : a - b;
  // Wrong choices are close to the answer and also stay between 0 and 20.
  const near = [answer + 1, answer - 1, answer + 2, answer - 2, answer + 3, answer - 3].filter((n) => n >= 0 && n <= 20);
  QUESTIONS.push({ question: `What is ${a} ${sign} ${b}?`, options: [answer, ...near.slice(0, 3)].map(String), correctAnswer: 0 });
}
for (let a = 1; a <= 10; a++) {
  for (let b = 1; b <= 10; b++) addQuestion(a, "+", b);
}
for (let a = 2; a <= 20; a++) {
  for (let b = 1; b <= Math.min(a, 10); b++) addQuestion(a, "-", b);
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function createQuiz(pool = QUESTIONS) {
  let deck = [], current = null, solved = [], score = 0;
  return {
    get score() { return score; },
    getNextQuestion() {
      // Refill when empty. Never repeat the last question or one already solved.
      const allowed = (q) => q.question !== current?.question && !solved.includes(q.question);
      if (!deck.some(allowed)) deck = shuffle(pool);
      const [q] = deck.splice(deck.findIndex(allowed), 1);
      const options = shuffle(q.options.map((text, i) => ({ text, correct: i === q.correctAnswer })));
      current = { question: q.question, options: options.map((o) => o.text), correctAnswer: options.findIndex((o) => o.correct) };
      return current;
    },
    handleAnswer(index) {
      if (score >= 2) return true;
      const right = index === current.correctAnswer;
      if (right) { score++; solved.push(current.question); }
      return right;
    },
  };
}
if (typeof module !== "undefined") module.exports = { createQuiz, QUESTIONS };
