document.addEventListener('DOMContentLoaded', () => {
    
    // --- Existing Tab Logic ---
    const mainTabsContainer = document.getElementById('mainTabs');
    const contentArea = document.querySelector('.content-area');

    function activateSubTab(subBtn) {
        if (!subBtn) return;
        const parentContent = subBtn.closest('.tab-content');
        const targetSubId = subBtn.dataset.sub;
        const targetSubContent = document.getElementById(targetSubId);

        parentContent.querySelectorAll('.subtab-button').forEach(b => b.classList.remove('active'));
        parentContent.querySelectorAll('.subtab-content').forEach(c => c.classList.remove('active'));

        subBtn.classList.add('active');
        if (targetSubContent) {
            targetSubContent.classList.add('active');
            targetSubContent.classList.add('fade-in');
        }
    }

    function activateMainTab(tabBtn) {
        const targetId = tabBtn.dataset.tab;
        const targetContent = document.getElementById(targetId);

        if (!targetContent) return;

        document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
        tabBtn.classList.add('active');
        tabBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });

        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        targetContent.classList.add('active');

        const firstSubBtn = targetContent.querySelector('.subtab-button');
        const activeSubBtn = targetContent.querySelector('.subtab-button.active');
        
        if (!activeSubBtn && firstSubBtn) {
            activateSubTab(firstSubBtn);
        }
    }

    mainTabsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.tab-button');
        if (btn) activateMainTab(btn);
    });

    contentArea.addEventListener('click', (e) => {
        const btn = e.target.closest('.subtab-button');
        if (btn) activateSubTab(btn);
    });

    const initialActiveTab = document.querySelector('.tab-button.active');
    if (initialActiveTab) activateMainTab(initialActiveTab);

    // --- NEW: Quiz / Test Logic ---

    // 1. Data Base (Questions based on Sivukhin content)
    const quizData = [
        {
            q: "Что такое Инерциальная Система Отсчета (ИСО)?",
            options: [
                "Система, где тело движется с ускорением без причин",
                "Система, в которой свободная материальная точка движется равномерно и прямолинейно",
                "Любая система, связанная с Землей",
                "Система, где не действуют силы трения"
            ],
            correct: 1
        },
        {
            q: "Какова главная особенность абсолютно твёрдого тела (АТТ) как модели?",
            options: [
                "Оно не имеет массы",
                "Расстояния между любыми его точками неизменны",
                "Оно движется только поступательно",
                "На него не действует гравитация"
            ],
            correct: 1
        },
        {
            q: "Чему равен момент импульса L относительно точки O?",
            options: [
                "Произведению массы на скорость (mv)",
                "Векторному произведению радиус-вектора на импульс [r × p]",
                "Скалярному произведению силы на путь",
                "Векторному произведению угловой скорости на радиус"
            ],
            correct: 1
        },
        {
            q: "Какая сила является неконсервативной?",
            options: [
                "Сила тяжести",
                "Сила упругости пружины",
                "Кулоновская сила",
                "Сила трения скольжения"
            ],
            correct: 3
        },
        {
            q: "Первая космическая скорость для Земли составляет примерно:",
            options: [
                "7,9 км/с",
                "11,2 км/с",
                "16,7 км/с",
                "300 000 км/с"
            ],
            correct: 0
        },
        {
            q: "Что утверждает теорема Гюйгенса-Штейнера?",
            options: [
                "Момент импульса замкнутой системы сохраняется",
                "I = Ic + md² (связь момента инерции относительно центра масс и параллельной оси)",
                "Ускорение пропорционально силе",
                "Период колебаний не зависит от амплитуды"
            ],
            correct: 1
        },
        {
            q: "В чем суть парадокса близнецов (СТО)?",
            options: [
                "Время течет быстрее для того, кто движется",
                "Один близнец стареет медленнее, так как испытывал ускорение при развороте",
                "Оба близнеца остаются одного возраста",
                "Масса близнеца увеличивается до бесконечности"
            ],
            correct: 1
        },
        {
            q: "Что такое резонанс?",
            options: [
                "Полное затухание колебаний",
                "Резкое возрастание амплитуды при совпадении внешней частоты с собственной",
                "Сложение двух волн с разной частотой",
                "Отражение звука от препятствия"
            ],
            correct: 1
        }
    ];

    // 2. UI Elements
    const modal = document.getElementById('testModal');
    const openBtn = document.getElementById('openTestBtn');
    const closeBtn = document.getElementById('closeTestBtn');
    const startActionBtn = document.getElementById('startQuizAction');
    const restartBtn = document.getElementById('restartQuizBtn');

    const startView = document.getElementById('quizStartView');
    const questionView = document.getElementById('quizQuestionView');
    const resultView = document.getElementById('quizResultView');

    const questionText = document.getElementById('questionText');
    const optionsContainer = document.getElementById('optionsContainer');
    const progressBar = document.getElementById('progressBar');
    const scoreVal = document.getElementById('scoreValue');
    const resultMsg = document.getElementById('resultMessage');

    // 3. State
    let currentQuestionIndex = 0;
    let score = 0;
    let shuffledQuestions = [];

    // 4. Functions
    function openModal() {
        modal.classList.add('active');
        resetQuiz();
    }

    function closeModal() {
        modal.classList.remove('active');
    }

    function resetQuiz() {
        startView.style.display = 'block';
        questionView.style.display = 'none';
        resultView.style.display = 'none';
        currentQuestionIndex = 0;
        score = 0;
        // Shuffle questions
        shuffledQuestions = [...quizData].sort(() => 0.5 - Math.random()).slice(0, 5); // Take 5 random questions
    }

    function startQuiz() {
        startView.style.display = 'none';
        questionView.style.display = 'block';
        showQuestion();
    }

    function showQuestion() {
        const q = shuffledQuestions[currentQuestionIndex];
        questionText.textContent = `${currentQuestionIndex + 1}. ${q.q}`;
        optionsContainer.innerHTML = '';
        
        // Update progress
        const progress = (currentQuestionIndex / shuffledQuestions.length) * 100;
        progressBar.style.width = `${progress}%`;

        q.options.forEach((opt, index) => {
            const btn = document.createElement('div');
            btn.className = 'quiz-option';
            btn.textContent = opt;
            btn.addEventListener('click', () => handleAnswer(index, q.correct, btn));
            optionsContainer.appendChild(btn);
        });
    }

    function handleAnswer(selectedIndex, correctIndex, btnElement) {
        // Disable all clicks
        const allOpts = optionsContainer.querySelectorAll('.quiz-option');
        allOpts.forEach(o => o.style.pointerEvents = 'none');

        if (selectedIndex === correctIndex) {
            btnElement.classList.add('correct');
            score++;
        } else {
            btnElement.classList.add('incorrect');
            // Show correct one
            allOpts[correctIndex].classList.add('correct');
        }

        setTimeout(() => {
            currentQuestionIndex++;
            if (currentQuestionIndex < shuffledQuestions.length) {
                showQuestion();
            } else {
                showResults();
            }
        }, 1200);
    }

    function showResults() {
        questionView.style.display = 'none';
        resultView.style.display = 'block';
        
        const percentage = Math.round((score / shuffledQuestions.length) * 100);
        scoreVal.textContent = `${percentage}%`;
        
        // Update CSS variable for circle chart
        resultView.style.setProperty('--score-pct', `${percentage}%`);

        if (percentage === 100) {
            resultMsg.textContent = "Блестяще! Вы готовы к экзамену.";
        } else if (percentage >= 60) {
            resultMsg.textContent = "Неплохо, но стоит повторить пару тем.";
        } else {
            resultMsg.textContent = "Рекомендуется перечитать конспект.";
        }
    }

    // 5. Event Listeners
    openBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    startActionBtn.addEventListener('click', startQuiz);
    restartBtn.addEventListener('click', resetQuiz);

    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
});
// Добавьте или обновите эти функции в script.js

let sessionHistory = JSON.parse(localStorage.getItem('quizHistory') || '[]');

function saveResultToHistory(score, questions, userAnswers) {
    const entry = {
        date: new Date().toLocaleString(),
        score: Math.round((score / questions.length) * 100),
        details: questions.map((q, i) => ({
            question: q.q,
            correctAnswer: q.options[q.correct],
            userAnswer: q.options[userAnswers[i]],
            isCorrect: userAnswers[i] === q.correct
        }))
    };
    sessionHistory.unshift(entry);
    if (sessionHistory.length > 10) sessionHistory.pop(); // Храним последние 10
    localStorage.setItem('quizHistory', JSON.stringify(sessionHistory));
}

function renderHistory() {
    const container = document.getElementById('historyList');
    if (sessionHistory.length === 0) {
        container.innerHTML = '<p class="quiz-intro">История пуста. Пройдите тест!</p>';
        return;
    }

    container.innerHTML = sessionHistory.map(item => `
        <div class="history-item">
            <div class="history-header">
                <span>${item.date}</span>
                <span class="${item.score >= 60 ? 'status-correct' : 'status-incorrect'}">${item.score}%</span>
            </div>
            <div class="history-details">
                ${item.details.map(d => `
                    <div class="history-q">
                        <b>Вопрос:</b> ${d.question}<br>
                        <span class="${d.isCorrect ? 'status-correct' : 'status-incorrect'}">
                            <b>Ваш ответ:</b> ${d.userAnswer}
                        </span>
                        ${!d.isCorrect ? `<br><small>Правильно: ${d.correctAnswer}</small>` : ''}
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

// Переключение вкладок в модальном окне
document.getElementById('showHistoryBtn').addEventListener('click', () => {
    document.getElementById('quizStartView').style.display = 'none';
    document.getElementById('quizQuestionView').style.display = 'none';
    document.getElementById('quizResultView').style.display = 'none';
    document.getElementById('quizHistoryView').style.display = 'block';
    document.getElementById('showHistoryBtn').classList.add('active');
    document.getElementById('showQuizBtn').classList.remove('active');
    renderHistory();
});

document.getElementById('showQuizBtn').addEventListener('click', () => {
    document.getElementById('quizHistoryView').style.display = 'none';
    document.getElementById('quizStartView').style.display = 'block';
    document.getElementById('showQuizBtn').classList.add('active');
    document.getElementById('showHistoryBtn').classList.remove('active');
});