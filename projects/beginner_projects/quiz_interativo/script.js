/**
 * Interactive Quiz Application
 * Handles logic for questions, scoring, and results.
 */

class QuizApp {
    constructor() {
        // Questions Data
        this.questions = [
            {
                question: "O que significa a sigla HTML?",
                options: [
                    "Hyperlinks and Text Markup Language",
                    "Hyper Text Markup Language",
                    "Home Tool Markup Language",
                    "Hyper Text Management Language"
                ],
                correct: 1
            },
            {
                question: "Qual propriedade CSS é usada para mudar a cor do texto?",
                options: [
                    "font-color",
                    "text-style",
                    "color",
                    "content-color"
                ],
                correct: 2
            },
            {
                question: "Qual o método correto para escrever 'Olá Mundo' num alerta JavaScript?",
                options: [
                    "msg('Olá Mundo')",
                    "alertBox('Olá Mundo')",
                    "console.log('Olá Mundo')",
                    "alert('Olá Mundo')"
                ],
                correct: 3
            },
            {
                question: "Como você seleciona um elemento com id 'demo' no CSS?",
                options: [
                    ".demo",
                    "#demo",
                    "*demo",
                    "id:demo"
                ],
                correct: 1
            },
            {
                question: "Qual tag HTML é usada para definir uma lista não ordenada?",
                options: [
                    "<ol>",
                    "<list>",
                    "<ul>",
                    "<li>"
                ],
                correct: 2
            },
            {
                question: "Dentro de qual elemento HTML colocamos o JavaScript?",
                options: [
                    "<js>",
                    "<scripting>",
                    "<javascript>",
                    "<script>"
                ],
                correct: 3
            },
            {
                question: "Qual o valor padrão da propriedade position no CSS?",
                options: [
                    "relative",
                    "fixed",
                    "absolute",
                    "static"
                ],
                correct: 3
            },
            {
                question: "Qual evento ocorre quando o usuário clica em um elemento HTML?",
                options: [
                    "onmouseclick",
                    "onclick",
                    "onchange",
                    "onmouseover"
                ],
                correct: 1
            },
            {
                question: "Qual atributo HTML deve ser usado para abrir um link em uma nova aba?",
                options: [
                    "target='_blank'",
                    "target='new'",
                    "rel='external'",
                    "href='new_tab'"
                ],
                correct: 0
            },
            {
                question: "Como se declara uma constante no JavaScript moderno (ES6)?",
                options: [
                    "constant myVar",
                    "var myVar",
                    "let myVar",
                    "const myVar"
                ],
                correct: 3
            }
        ];

        // DOM Elements
        this.startScreen = document.getElementById('start-screen');
        this.quizScreen = document.getElementById('quiz-screen');
        this.resultScreen = document.getElementById('result-screen');

        this.startBtn = document.getElementById('start-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.restartBtn = document.getElementById('restart-btn');

        this.questionText = document.getElementById('question-text');
        this.optionsContainer = document.getElementById('options-container');
        this.questionNumberText = document.getElementById('question-number');
        this.scoreDisplayText = document.getElementById('score-display');
        this.progressFill = document.getElementById('progress-fill');
        this.feedbackMessage = document.getElementById('feedback-message');

        this.totalQuestionsCount = document.getElementById('total-questions-count');
        this.correctAnswersText = document.getElementById('correct-answers');
        this.resultTitle = document.getElementById('result-title');
        this.resultText = document.getElementById('result-text');
        this.resultEmoji = document.getElementById('result-emoji');

        // State
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.isAnswered = false;

        this.init();
    }

    init() {
        this.totalQuestionsCount.textContent = this.questions.length;
        document.querySelectorAll('.total-questions').forEach(el => el.textContent = this.questions.length);

        this.startBtn.addEventListener('click', () => this.startQuiz());
        this.nextBtn.addEventListener('click', () => this.nextQuestion());
        this.restartBtn.addEventListener('click', () => this.restartQuiz());
    }

    startQuiz() {
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.showScreen('quiz-screen');
        this.loadQuestion();
    }

    showScreen(screenId) {
        [this.startScreen, this.quizScreen, this.resultScreen].forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    loadQuestion() {
        this.isAnswered = false;
        const currentQuestion = this.questions[this.currentQuestionIndex];

        // Update Progress
        this.questionNumberText.textContent = `Questão ${this.currentQuestionIndex + 1} de ${this.questions.length}`;
        const progress = ((this.currentQuestionIndex) / this.questions.length) * 100;
        this.progressFill.style.width = `${progress}%`;
        this.scoreDisplayText.textContent = `Pontos: ${this.score}`;

        // Reset UI
        this.questionText.textContent = currentQuestion.question;
        this.optionsContainer.innerHTML = '';
        this.feedbackMessage.innerHTML = '';
        this.nextBtn.classList.add('hidden');

        // Generate Options
        currentQuestion.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.className = 'option-btn';

            // Create prefix element
            const prefix = document.createElement('span');
            prefix.className = 'option-prefix';
            prefix.textContent = String.fromCharCode(65 + index);

            // Create content element
            const content = document.createElement('span');
            content.className = 'option-content';
            content.textContent = option; // Use textContent here to safely show tags

            button.appendChild(prefix);
            button.appendChild(content);

            button.addEventListener('click', () => this.selectOption(index, button));
            this.optionsContainer.appendChild(button);
        });
    }

    selectOption(index, button) {
        if (this.isAnswered) return;
        this.isAnswered = true;

        const correctIndex = this.questions[this.currentQuestionIndex].correct;
        const optionButtons = this.optionsContainer.querySelectorAll('.option-btn');

        if (index === correctIndex) {
            this.score += 10;
            button.classList.add('correct');
            this.showFeedback(true, "Excelente! Você acertou.");
        } else {
            button.classList.add('wrong');
            optionButtons[correctIndex].classList.add('correct');
            this.showFeedback(false, "Poxa, não foi dessa vez.");
        }

        // Disable all options
        optionButtons.forEach(btn => btn.disabled = true);

        // Show Next Button
        this.nextBtn.classList.remove('hidden');

        // Final Progress Bar Update
        if (this.currentQuestionIndex === this.questions.length - 1) {
            this.progressFill.style.width = '100%';
        }
    }

    showFeedback(isCorrect, message) {
        this.feedbackMessage.className = `feedback-message ${isCorrect ? 'correct' : 'wrong'}`;
        this.feedbackMessage.innerHTML = `
            <span>${isCorrect ? '✓' : '✗'}</span>
            <span>${message}</span>
        `;
    }

    nextQuestion() {
        this.currentQuestionIndex++;
        if (this.currentQuestionIndex < this.questions.length) {
            this.loadQuestion();
        } else {
            this.showResults();
        }
    }

    showResults() {
        this.showScreen('result-screen');
        const correctCount = this.score / 10;
        this.correctAnswersText.textContent = correctCount;

        let title, text, emoji;

        if (correctCount === this.questions.length) {
            emoji = '🏆';
            title = 'Perfeito!';
            text = 'Você é um mestre do desenvolvimento web!';
        } else if (correctCount >= 7) {
            emoji = '🌟';
            title = 'Muito Bom!';
            text = 'Você tem um ótimo conhecimento técnico.';
        } else if (correctCount >= 5) {
            emoji = '👍';
            title = 'Bom Trabalho!';
            text = 'Você está no caminho certo. Continue estudando!';
        } else {
            emoji = '📚';
            title = 'Continue Praticando';
            text = 'A prática leva à perfeição. Tente novamente!';
        }

        this.resultEmoji.textContent = emoji;
        this.resultTitle.textContent = title;
        this.resultText.textContent = text;
    }

    restartQuiz() {
        this.startQuiz();
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new QuizApp();
    console.log('🧠 Quiz App initialized!');
});
