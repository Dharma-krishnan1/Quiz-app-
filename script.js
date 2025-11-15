document.addEventListener('DOMContentLoaded', () => {
    let currentUser = null;
    let currentCategory = null;
    let questions = [];
    let currentQuestionIndex = 0;
    let userAnswers = {}; // To store user's answers for previous button
    let score = 0;
    let quizStartTime;

    const views = document.querySelectorAll('.view');
    const mainNavbar = document.querySelector('.navbar');
    const userHeader = document.getElementById('user-header');
    const userGreeting = document.getElementById('user-greeting');
    const logo = document.querySelector('.logo');
    const getStartedBtn = document.getElementById('get-started-btn');
    const headerLoginBtn = document.getElementById('header-login-btn');
    const authView = document.getElementById('auth-view');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const showSignupLink = document.getElementById('show-signup-link');
    const showLoginLink = document.getElementById('show-login-link');
    const signupBtn = document.getElementById('signup-btn');
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const backToLandingBtn = document.getElementById('back-to-landing-btn');
    const categoryList = document.getElementById('category-list');
    const quizCategoryTitle = document.getElementById('quiz-category-title');
    const questionCounter = document.getElementById('question-counter');
    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const nextQuestionBtn = document.getElementById('next-question-btn');
    const playAgainBtn = document.getElementById('play-again-btn');
    const leaderboardTitle = document.getElementById('leaderboard-title');
    const leaderboardTableBody = document.querySelector('#leaderboard-table tbody');
    const backToCategoriesBtn = document.getElementById('back-to-categories-btn');
    const homeBtn = document.getElementById('home-btn');
    const prevQuestionBtn = document.getElementById('prev-question-btn');
    const toast = document.getElementById('toast');
    const finalScoreEl = document.getElementById('final-score');
    const totalQuestionsEl = document.getElementById('total-questions');
    const viewLeaderboardBtn = document.getElementById('view-leaderboard-btn');
    const resultsPercentageEl = document.getElementById('results-percentage');
    const progressCircle = document.querySelector('.progress-ring__circle');
    const correctAnswersEl = document.getElementById('correct-answers');
    const incorrectAnswersEl = document.getElementById('incorrect-answers');
    const timeSpentEl = document.getElementById('time-spent'); // FIX: Added selector for the time element
    const API_BASE_URL = 'http://localhost:3001/api';

    function showView(viewId) {
        views.forEach(view => view.classList.add('hidden'));
        document.getElementById(viewId).classList.remove('hidden');
        const isLoggedInView = viewId !== 'auth-view' && viewId !== 'landing-view';
        userHeader.classList.toggle('hidden', !isLoggedInView);
        mainNavbar.classList.toggle('hidden', isLoggedInView);
    }

    function showToast(message, isError = false) {
        toast.textContent = message;
        toast.className = isError ? 'error show' : 'success show';
        setTimeout(() => toast.className = toast.className.replace('show', ''), 3000);
    }

    function handleLogin(user) {
        currentUser = user;
        userGreeting.textContent = `Welcome, ${currentUser.username}!`;
        loadCategories();
    }

    function handleLogout() {
        currentUser = null;
        showView('landing-view');
    }

    function getCategoryIcon(categoryName) {
        const name = categoryName.toLowerCase();
        if (name.includes('culture') || name.includes('company')) { return `<svg class="category-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" /></svg>`; }
        if (name.includes('product') || name.includes('expert')) { return `<svg class="category-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.998 15.998 0 011.622-3.385m5.043.025a15.998 15.998 0 001.622-3.385m3.388 1.62a15.998 15.998 0 00-1.622-3.385m-5.043.025a15.998 15.998 0 01-3.388-1.621m7.962 7.962a3 3 0 00-1.128 5.78l-.025.043a2.25 2.25 0 01-2.245 2.4 4.5 4.5 0 00-2.245-8.4c.399 0 .78.078 1.128.22z" /></svg>`; }
        if (name.includes('security') || name.includes('aware')) { return `<svg class="category-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.286zm0 13.036h.008v.008h-.008v-.008z" /></svg>`; }
        return `<svg class="category-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M10.125 2.25h-4.5c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125v-9M10.125 2.25h.375a9 9 0 019 9v.375M10.125 2.25A3.375 3.375 0 0113.5 5.625v1.5c0 .621.504 1.125 1.125 1.125h1.5a3.375 3.375 0 013.375 3.375M9 15l2.25 2.25L15 12" /></svg>`;
    }

    async function loadCategories() {
        try {
            const response = await fetch(`${API_BASE_URL}/categories`);
            const categories = await response.json();
            categoryList.innerHTML = '';
            categories.forEach(category => {
                const card = document.createElement('div');
                card.className = 'category-card';
                card.innerHTML = `${getCategoryIcon(category.name)}<h3>${category.name}</h3>`;
                card.addEventListener('click', () => startQuiz(category));
                categoryList.appendChild(card);
            });
            showView('category-view');
        } catch (error) { showToast(error.message, true); }
    }

    async function startQuiz(category) {
        currentCategory = category;
        try {
            const response = await fetch(`${API_BASE_URL}/questions/${currentCategory.id}`);
            questions = await response.json();
            if (questions.length === 0) { return showToast("No questions available for this category yet!", true); }
            currentQuestionIndex = 0;
            score = 0;
            userAnswers = {};
            quizStartTime = new Date();
            quizCategoryTitle.textContent = currentCategory.name;
            showView("quiz-view");
            renderQuestion();
        } catch (error) { showToast(error.message, true); }
    }

    function renderQuestion() {
        // Clear previous state
        optionsContainer.innerHTML = "";
        nextQuestionBtn.classList.add("hidden");
        prevQuestionBtn.classList.add("hidden");

        const question = questions[currentQuestionIndex];
        questionCounter.textContent = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
        questionText.textContent = question.question_text;
        
        question.options.forEach(opt => {
            const button = document.createElement("button");
            button.textContent = opt.option_text;
            button.className = "option-btn";
            button.dataset.optionId = opt.id;
            button.dataset.correct = opt.is_correct;
            button.addEventListener("click", handleOptionSelect);
            optionsContainer.appendChild(button);
        });

        if (userAnswers[currentQuestionIndex]) {
            showAnswerFeedback();
        }

        if (currentQuestionIndex > 0) {
            prevQuestionBtn.classList.remove("hidden");
        }
    }
    
    function showAnswerFeedback() {
        const selectedOptionId = userAnswers[currentQuestionIndex];
        Array.from(optionsContainer.children).forEach(button => {
            if (button.dataset.correct === "true") {
                button.classList.add("correct");
            } else if (button.dataset.optionId === selectedOptionId) {
                button.classList.add("incorrect");
            }
            button.disabled = true;
        });
        nextQuestionBtn.textContent = currentQuestionIndex < questions.length - 1 ? "Next Question" : "Finish Quiz";
        nextQuestionBtn.classList.remove("hidden");
    }

    function handleOptionSelect(e) {
        const selectedBtn = e.target;
        userAnswers[currentQuestionIndex] = selectedBtn.dataset.optionId;
        showAnswerFeedback();
    }

    function handleNextQuestion() {
        currentQuestionIndex++;
        if (currentQuestionIndex < questions.length) {
            renderQuestion();
        } else {
            submitScoreAndShowResults();
        }
    }

    function handlePrevQuestion() {
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            renderQuestion();
        }
    }

    function formatTime(totalSeconds) {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    async function submitScoreAndShowResults() {
        // Calculate score based on stored answers
        score = 0;
        for (let i = 0; i < questions.length; i++) {
            const question = questions[i];
            const userAnswerId = userAnswers[i];
            const correctOption = question.options.find(opt => opt.is_correct);
            if (correctOption && userAnswerId == correctOption.id) {
                score++;
            }
        }

        const quizEndTime = new Date();
        const timeSpentInSeconds = Math.round((quizEndTime - quizStartTime) / 1000);

        try {
            // First, try to save the score
            await fetch(`${API_BASE_URL}/scores`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: currentUser.id, categoryId: currentCategory.id, score: score })
            });

            // If saving is successful, then update the UI
            const total = questions.length;
            const incorrect = total - score;
            const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

            finalScoreEl.textContent = score;
            totalQuestionsEl.textContent = total;
            correctAnswersEl.textContent = score;
            incorrectAnswersEl.textContent = incorrect;
            resultsPercentageEl.textContent = `${percentage}%`;
            
            if (timeSpentEl) { // Check if element exists before updating
                timeSpentEl.textContent = formatTime(timeSpentInSeconds);
            }
            
            const radius = progressCircle.r.baseVal.value;
            const circumference = 2 * Math.PI * radius;
            progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
            progressCircle.style.strokeDashoffset = circumference; // Start at 0
            
            // Trigger animation
            setTimeout(() => {
                const offset = circumference - (percentage / 100) * circumference;
                progressCircle.style.strokeDashoffset = offset;
            }, 10);
            
            showView("results-view");

        } catch (error) {
            console.error("Error submitting score:", error);
            showToast("Failed to save score. Please try again.", true);
        }
    }

    async function showLeaderboard() {
        try {
            const response = await fetch(`${API_BASE_URL}/leaderboard/${currentCategory.id}`);
            const leaderboard = await response.json();
            leaderboardTitle.textContent = `${currentCategory.name} Leaderboard`;
            leaderboardTableBody.innerHTML = "";
            if (leaderboard.length === 0) {
                leaderboardTableBody.innerHTML = '<tr><td colspan="3">No scores yet! Be the first!</td></tr>';
            } else {
                leaderboard.forEach((entry, index) => {
                    const row = `<tr><td>${index + 1}</td><td>${entry.username}</td><td>${entry.score}</td></tr>`;
                    leaderboardTableBody.innerHTML += row;
                });
            }
            showView("leaderboard-view");
        } catch (error) {
            showToast("Could not load leaderboard.", true);
        }
    }

    async function handleAuth(endpoint, username, password) {
        if (!username || !password) return showToast('Please fill in all fields.', true);
        try {
            const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message);
            showToast(data.message);
            if (endpoint === 'login') {
                handleLogin(data.user);
            } else {
                showLoginLink.click();
            }
        } catch (error) {
            showToast(error.message, true);
        }
    }

    function showAuthView() {
        showView('auth-view');
        loginForm.classList.remove('hidden');
        signupForm.classList.add('hidden');
    }

    getStartedBtn.addEventListener('click', showAuthView);
    headerLoginBtn.addEventListener('click', showAuthView);
    logo.addEventListener('click', () => currentUser ? loadCategories() : showView('landing-view'));
    backToLandingBtn.addEventListener('click', () => showView('landing-view'));
    showSignupLink.addEventListener('click', () => { loginForm.classList.add('hidden'); signupForm.classList.remove('hidden'); });
    showLoginLink.addEventListener('click', () => { signupForm.classList.add('hidden'); loginForm.classList.remove('hidden'); });
    signupBtn.addEventListener('click', () => handleAuth('register', document.getElementById('signup-username').value, document.getElementById('signup-password').value));
    loginBtn.addEventListener('click', () => handleAuth('login', document.getElementById('login-username').value, document.getElementById('login-password').value));
    logoutBtn.addEventListener('click', handleLogout);
    nextQuestionBtn.addEventListener('click', handleNextQuestion);
    playAgainBtn.addEventListener('click', loadCategories);
    viewLeaderboardBtn.addEventListener('click', showLeaderboard);
    backToCategoriesBtn.addEventListener('click', loadCategories);
    homeBtn.addEventListener('click', loadCategories);
    prevQuestionBtn.addEventListener('click', handlePrevQuestion);

    showView('landing-view');
});