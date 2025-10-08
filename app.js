document.addEventListener('DOMContentLoaded', () => {
    // Data from data.js is available globally as `data`

    // Screens
    const startScreen = document.getElementById('start-screen');
    const practiceScreen = document.getElementById('practice-screen');
    const resultScreen = document.getElementById('result-screen');
    const settingsModal = document.getElementById('settings-modal');

    // Buttons
    const modifySettingsBtn = document.getElementById('modify-settings-btn');
    const startBtn = document.getElementById('start-btn');
    const saveSettingsBtn = document.getElementById('save-settings-btn');
    const selectAllBtn = document.getElementById('select-all-btn');
    const deselectAllBtn = document.getElementById('deselect-all-btn');
    const submitAnswerBtn = document.getElementById('submit-answer-btn');
    const nextQuestionBtn = document.getElementById('next-question-btn');
    const earlyExitBtn = document.getElementById('early-exit-btn');
    const restartBtn = document.getElementById('restart-btn');

    // Other Elements
    const practiceRangeDisplay = document.getElementById('practice-range-display');
    const progressTracker = document.getElementById('progress-tracker');
    const questionDisplay = document.getElementById('question-display');
    const statusBar = document.getElementById('status-bar');
    const answerInput = document.getElementById('answer-input');
    const scoreDisplay = document.getElementById('score-display');
    const reviewTable = document.getElementById('review-table');

    // Settings Checkboxes
    const catTime = document.getElementById('cat-time');
    const catDay = document.getElementById('cat-day');
    const catWeek = document.getElementById('cat-week');
    const catMonth = document.getElementById('cat-month');
    const catYear = document.getElementById('cat-year');
    const allCategoryCheckboxes = [catTime, catDay, catWeek, catMonth, catYear];

    // Settings Radio Buttons
    const timeAllRadio = document.getElementById('time-all');
    const timeHoursRadio = document.getElementById('time-hours');
    const timeMinutesRadio = document.getElementById('time-minutes');

    // App State
    let settings = {
        time: 'all', // 'all', 'hours', 'minutes'
        period_day: true,
        week: true,
        month: true,
        year: true,
    };
    let questions = [];
    let currentQuestionIndex = 0;
    let score = 0;
    let userAnswers = [];

    // --- Settings Modal --- //

    modifySettingsBtn.addEventListener('click', () => {
        settingsModal.classList.remove('hidden');
    });

    saveSettingsBtn.addEventListener('click', () => {
        // Update settings state
        if (catTime.checked) {
            const timeOption = document.querySelector('input[name="time-option"]:checked');
            settings.time = timeOption ? timeOption.value : 'none';
        } else {
            settings.time = 'none';
        }
        settings.period_day = catDay.checked;
        settings.week = catWeek.checked;
        settings.month = catMonth.checked;
        settings.year = catYear.checked;

        // Update display
        updatePracticeRangeDisplay();

        settingsModal.classList.add('hidden');
    });

    selectAllBtn.addEventListener('click', () => {
        allCategoryCheckboxes.forEach(cb => cb.checked = true);
        timeAllRadio.checked = true;
    });

    deselectAllBtn.addEventListener('click', () => {
        allCategoryCheckboxes.forEach(cb => cb.checked = false);
        // Uncheck all radio buttons for time as well
        document.querySelector('input[name="time-option"]:checked').checked = false;
    });

    function updatePracticeRangeDisplay() {
        const selected = [];
        if (catTime.checked) {
            if (timeAllRadio.checked) selected.push('時間');
            else if (timeHoursRadio.checked) selected.push('小時');
            else if (timeMinutesRadio.checked) selected.push('分鐘');
        }
        if (catDay.checked) selected.push('天數');
        if (catWeek.checked) selected.push('星期');
        if (catMonth.checked) selected.push('月');
        if (catYear.checked) selected.push('年');

        if (selected.length === 5 && timeAllRadio.checked) {
            practiceRangeDisplay.textContent = '全部';
        } else if (selected.length === 0) {
            practiceRangeDisplay.textContent = '未選擇';
        } else {
            practiceRangeDisplay.textContent = selected.join('、');
        }
    }

    // --- Game Logic --- //

    startBtn.addEventListener('click', () => {
        generateQuestions();
        if (questions.length === 0) {
            alert('請至少選擇一個練習範圍！');
            return;
        }
        currentQuestionIndex = 0;
        score = 0;
        userAnswers = [];
        startScreen.classList.add('hidden');
        practiceScreen.classList.remove('hidden');
        displayQuestion();
    });

    function generateQuestions() {
        questions = [];
        const selectedCategories = [];

        if (settings.time !== 'none') {
            if (settings.time === 'all') {
                selectedCategories.push(...data.time.hours, ...data.time.minutes);
            } else if (settings.time === 'hours') {
                selectedCategories.push(...data.time.hours);
            } else if (settings.time === 'minutes') {
                selectedCategories.push(...data.time.minutes);
            }
        }
        if (settings.period_day) {
            selectedCategories.push(...data.period_day.data);
        }
        if (settings.week) {
            selectedCategories.push(...data.period_complex.week);
        }
        if (settings.month) {
            selectedCategories.push(...data.period_complex.month);
        }
        if (settings.year) {
            selectedCategories.push(...data.period_complex.year);
        }

        // Shuffle and pick 10 questions
        const shuffled = selectedCategories.sort(() => 0.5 - Math.random());
        questions = shuffled.slice(0, 10);
    }

    function displayQuestion() {
        if (currentQuestionIndex >= questions.length) {
            showResults();
            return;
        }
        progressTracker.textContent = `第${currentQuestionIndex + 1}題 / 共${questions.length}題`;
        const question = questions[currentQuestionIndex];
        questionDisplay.textContent = question.kanji;
        statusBar.textContent = '';
        answerInput.value = '';
        submitAnswerBtn.classList.remove('hidden');
        nextQuestionBtn.classList.add('hidden');
        // Focus with a delay for iOS
        setTimeout(() => answerInput.focus(), 100);
    }

    function checkAnswer() {
        const userAnswer = answerInput.value.trim();
        const correctAnswer = questions[currentQuestionIndex].kana;
        userAnswers.push({ question: questions[currentQuestionIndex], answer: userAnswer });

        if (correctAnswer.includes(userAnswer)) {
            statusBar.textContent = '答對！';
            statusBar.classList.remove('text-red-500');
            statusBar.classList.add('text-green-500');
            score++;
        } else {
            statusBar.textContent = `錯誤，正解為：${correctAnswer.join(' 或 ')}`;
            statusBar.classList.remove('text-green-500');
            statusBar.classList.add('text-red-500');
        }

        submitAnswerBtn.classList.add('hidden');
        nextQuestionBtn.classList.remove('hidden');
    }

    submitAnswerBtn.addEventListener('click', checkAnswer);

    document.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            if (!submitAnswerBtn.classList.contains('hidden') && document.activeElement === answerInput) {
                checkAnswer();
            } else if (!nextQuestionBtn.classList.contains('hidden')) {
                nextQuestionBtn.click();
            }
        }
    });

    nextQuestionBtn.addEventListener('click', () => {
        currentQuestionIndex++;
        displayQuestion();
    });

    earlyExitBtn.addEventListener('click', () => {
        showResults();
    });

    function showResults() {
        document.body.classList.remove('flex', 'items-center');
        practiceScreen.classList.add('hidden');
        resultScreen.classList.remove('hidden');
        scoreDisplay.textContent = `您答對了 ${score} / ${questions.length} 題！`;
        renderReviewTable();
    }

    function renderReviewTable() {
        let tableHtml = `
            <div class="hidden md:grid md:grid-cols-4 gap-4 font-bold border-b-2 pb-2">
                <div>題目</div>
                <div>您的答案</div>
                <div>正解？</div>
                <div>正解說明</div>
            </div>
        `;

        userAnswers.forEach(item => {
            const isCorrect = item.question.kana.includes(item.answer);
            const correctnessClass = isCorrect ? 'text-green-500' : 'text-red-500';
            const correctnessText = isCorrect ? '✓' : '✗';

            // For mobile (stacked view)
            tableHtml += `
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4 py-2 border-b">
                    <div class="md:hidden font-bold">題目</div>
                    <div>${item.question.kanji}</div>
                    
                    <div class="md:hidden font-bold">您的答案</div>
                    <div class="${correctnessClass}">${item.answer || '未作答'}</div>
                    
                    <div class="md:hidden font-bold">正解？</div>
                    <div class="${correctnessClass}">${correctnessText}</div>
                    
                    <div class="md:hidden font-bold">正解說明</div>
                    <div>${item.question.kana.join(' 或 ')}</div>
                </div>
            `;
        });

        reviewTable.innerHTML = tableHtml;
    }

    restartBtn.addEventListener('click', () => {
        document.body.classList.add('flex', 'items-center');
        resultScreen.classList.add('hidden');
        startScreen.classList.remove('hidden');
    });

});
