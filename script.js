
// =====================================
// STUDYSMART - JAVASCRIPT
// =====================================


// 1. GEGEVENS OPHALEN UIT LOCALSTORAGE

let tasks = JSON.parse(localStorage.getItem("studyTasks")) || [];
let flashcards = JSON.parse(localStorage.getItem("studyFlashcards")) || [];
let quizHistory = JSON.parse(localStorage.getItem("studyQuizHistory")) || [];


// 2. NAVIGATIE

function updateNavigation() {
    const currentPage = location.hash || "#dashboard";

    document.querySelectorAll(".nav-link").forEach(function(link) {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === currentPage
        );
    });
}

window.addEventListener("hashchange", updateNavigation);
updateNavigation();


// 3. STUDIEPLANNER

const taskForm = document.getElementById("taskForm");

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("taskName").value.trim();
    const subject = document.getElementById("taskSubject").value;
    const date = document.getElementById("taskDate").value;

    if (!name || !subject || !date) {
        alert("Vul alle velden in.");
        return;
    }

    const newTask = {
        id: Date.now(),
        name: name,
        subject: subject,
        date: date,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();
    updateDashboard();

    taskForm.reset();
});

function saveTasks() {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
}

function renderTasks() {
    const taskList = document.getElementById("taskList");
    const filter = document.getElementById("taskFilter").value;

    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(function(task) {
        if (filter === "open") {
            return !task.completed;
        }

        if (filter === "completed") {
            return task.completed;
        }

        return true;
    });

    if (filteredTasks.length === 0) {
        taskList.textContent = "Geen taken gevonden.";
        taskList.className = "empty-message";
        return;
    }

    taskList.className = "";

    filteredTasks.sort(function(a, b) {
        return a.date.localeCompare(b.date);
    });

    filteredTasks.forEach(function(task) {
        const item = document.createElement("div");
        item.className = "task-item";

        if (task.completed) {
            item.classList.add("done");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Taak afgerond");

        checkbox.addEventListener("change", function() {
            task.completed = checkbox.checked;
            saveTasks();
            renderTasks();
            updateDashboard();
        });

        const details = document.createElement("div");
        details.className = "task-details";

        const title = document.createElement("h3");
        title.textContent = task.name;

        const info = document.createElement("p");
        info.textContent = task.subject + " | Deadline: " + task.date;

        details.appendChild(title);
        details.appendChild(info);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Verwijderen";

        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        item.appendChild(checkbox);
        item.appendChild(details);
        item.appendChild(deleteButton);

        taskList.appendChild(item);
    });
}

function deleteTask(id) {
    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveTasks();
    renderTasks();
    updateDashboard();
}

document.getElementById("taskFilter").addEventListener("change", renderTasks);


// 4. DASHBOARD BIJWERKEN

function updateDashboard() {
    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const open = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("dashboardPercentage").textContent = percentage + "%";

    document.querySelector(".progress-circle").style.background =
        `conic-gradient(#9274b7 ${percentage}%, #eee9f5 ${percentage}%)`;

    document.getElementById("progressCompleted").textContent = completed;
    document.getElementById("progressOpen").textContent = open;

    document.getElementById("progressBarFill").style.width = percentage + "%";

    document.getElementById("progressText").textContent =
        percentage + "% van je taken afgerond.";

    const dashboardTasks = document.getElementById("dashboardTasks");
    dashboardTasks.innerHTML = "";

    const latestTasks = tasks.slice().sort(function(a, b) {
        return a.date.localeCompare(b.date);
    }).slice(0, 4);

    if (latestTasks.length === 0) {
        dashboardTasks.textContent = "Je hebt nog geen taken.";
        dashboardTasks.className = "empty-message";
    } else {
        dashboardTasks.className = "";

        latestTasks.forEach(function(task) {
            const item = document.createElement("div");
            item.className = "dashboard-task";

            const title = document.createElement("strong");
            title.textContent = task.name;

            const info = document.createElement("p");
            info.textContent = task.subject + " | " + task.date;

            if (task.completed) {
                title.style.textDecoration = "line-through";
                title.style.color = "#aaa";
            }

            item.appendChild(title);
            item.appendChild(info);
            dashboardTasks.appendChild(item);
        });
    }

    updateProgress();
}


// 5. FLASHCARDS

const flashcardForm = document.getElementById("flashcardForm");

flashcardForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const question = document.getElementById("questionInput").value.trim();
    const answer = document.getElementById("answerInput").value.trim();

    if (!question || !answer) {
        alert("Vul zowel een vraag als een antwoord in.");
        return;
    }

    const newCard = {
        id: Date.now(),
        question: question,
        answer: answer
    };

    flashcards.push(newCard);

    saveFlashcards();
    renderFlashcards();
    updateDashboard();

    flashcardForm.reset();
});

function saveFlashcards() {
    localStorage.setItem("studyFlashcards", JSON.stringify(flashcards));
}

function renderFlashcards() {
    const list = document.getElementById("flashcardList");

    list.innerHTML = "";

    document.getElementById("flashcardCounter").textContent =
        flashcards.length + " kaartjes";

    if (flashcards.length === 0) {
        list.textContent = "Je hebt nog geen flashcards.";
        list.className = "empty-message";
        return;
    }

    list.className = "flashcard-grid";

    flashcards.forEach(function(card) {
        const cardElement = document.createElement("div");
        cardElement.className = "flashcard";

        let flipped = false;

        const label = document.createElement("small");
        label.textContent = "VRAAG";

        const content = document.createElement("h3");
        content.textContent = card.question;

        const hint = document.createElement("p");
        hint.className = "card-answer";
        hint.textContent = "Klik om het antwoord te bekijken.";

        const actions = document.createElement("div");
        actions.className = "flashcard-actions";

        const flipButton = document.createElement("button");
        flipButton.className = "primary-button";
        flipButton.textContent = "Draai kaartje om";

        flipButton.addEventListener("click", function(event) {
            event.stopPropagation();
            flipped = !flipped;

            if (flipped) {
                label.textContent = "ANTWOORD";
                content.textContent = card.answer;
                hint.textContent = "Klik opnieuw om de vraag te bekijken.";
                flipButton.textContent = "Bekijk vraag";
            } else {
                label.textContent = "VRAAG";
                content.textContent = card.question;
                hint.textContent = "Klik om het antwoord te bekijken.";
                flipButton.textContent = "Draai kaartje om";
            }
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Verwijderen";

        deleteButton.addEventListener("click", function(event) {
            event.stopPropagation();
            deleteFlashcard(card.id);
        });

        cardElement.addEventListener("click", function() {
            flipButton.click();
        });

        actions.appendChild(flipButton);
        actions.appendChild(deleteButton);

        cardElement.appendChild(label);
        cardElement.appendChild(content);
        cardElement.appendChild(hint);
        cardElement.appendChild(actions);

        list.appendChild(cardElement);
    });
}

function deleteFlashcard(id) {
    flashcards = flashcards.filter(function(card) {
        return card.id !== id;
    });

    saveFlashcards();
    renderFlashcards();
    updateDashboard();
}


// 6. QUIZ

const quizQuestions = [
    {
        question: "Wat is de hoofdstad van Nederland?",
        answers: ["Rotterdam", "Amsterdam", "Utrecht", "Den Haag"],
        correct: 1
    },
    {
        question: "Hoeveel is 8 x 7?",
        answers: ["54", "48", "56", "64"],
        correct: 2
    },
    {
        question: "Welk orgaan pompt bloed door het lichaam?",
        answers: ["Longen", "Lever", "Hart", "Nieren"],
        correct: 2
    },
    {
        question: "Welke taal wordt voornamelijk gesproken in Duitsland?",
        answers: ["Frans", "Duits", "Spaans", "Italiaans"],
        correct: 1
    },
    {
        question: "Welke planeet staat het dichtst bij de zon?",
        answers: ["Venus", "Mars", "Aarde", "Mercurius"],
        correct: 3
    }
];

let currentQuestion = 0;
let quizScore = 0;

document.getElementById("startQuiz").addEventListener("click", startQuiz);

function startQuiz() {
    currentQuestion = 0;
    quizScore = 0;

    showQuestion();
}

function showQuestion() {
    const content = document.getElementById("quizContent");

    document.getElementById("quizProgress").textContent =
        "Vraag " + (currentQuestion + 1) + " van " + quizQuestions.length;

    const question = quizQuestions[currentQuestion];

    content.innerHTML = "";

    const title = document.createElement("p");
    title.className = "quiz-question";
    title.textContent = question.question;

    content.appendChild(title);

    question.answers.forEach(function(answer, index) {
        const label = document.createElement("label");
        label.className = "quiz-option";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "quizAnswer";
        radio.value = index;

        const text = document.createElement("span");
        text.textContent = answer;

        label.appendChild(radio);
        label.appendChild(text);

        content.appendChild(label);
    });

    const nextButton = document.createElement("button");
    nextButton.className = "primary-button";
    nextButton.textContent =
        currentQuestion === quizQuestions.length - 1
        ? "Bekijk resultaat"
        : "Volgende vraag";

    nextButton.addEventListener("click", checkAnswer);

    content.appendChild(nextButton);
}

function checkAnswer() {
    const selected = document.querySelector(
        'input[name="quizAnswer"]:checked'
    );

    if (!selected) {
        alert("Selecteer eerst een antwoord.");
        return;
    }

    const correctAnswer = quizQuestions[currentQuestion].correct;

    if (Number(selected.value) === correctAnswer) {
        quizScore++;
    }

    currentQuestion++;

    if (currentQuestion < quizQuestions.length) {
        showQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    const percentage = Math.round(
        (quizScore / quizQuestions.length) * 100
    );

    const result = {
        date: new Date().toLocaleDateString("nl-NL"),
        score: quizScore,
        total: quizQuestions.length,
        percentage: percentage
    };

    quizHistory.push(result);

    localStorage.setItem(
        "studyQuizHistory",
        JSON.stringify(quizHistory)
    );

    document.getElementById("quizProgress").textContent = "Quiz afgerond";

    const content = document.getElementById("quizContent");
    content.innerHTML = "";

    const resultBox = document.createElement("div");
    resultBox.className = "quiz-result";

    const title = document.createElement("h2");
    title.textContent = "Je hebt " + percentage + "% gehaald!";

    const description = document.createElement("p");
    description.textContent =
        "Je had " + quizScore + " van de " +
        quizQuestions.length + " vragen goed.";

    const restartButton = document.createElement("button");
    restartButton.className = "primary-button";
    restartButton.textContent = "Opnieuw proberen";
    restartButton.addEventListener("click", startQuiz);

    resultBox.appendChild(title);
    resultBox.appendChild(description);
    resultBox.appendChild(restartButton);

    content.appendChild(resultBox);

    document.getElementById("lastQuizResult").textContent =
        percentage + "% - " + quizScore + " van de " +
        quizQuestions.length + " vragen goed.";

    updateProgress();
}


// 7. VOORTGANG EN QUIZGESCHIEDENIS

function updateProgress() {
    document.getElementById("progressCards").textContent = flashcards.length;

    document.getElementById("progressQuizzes").textContent =
        quizHistory.length;

    const average = quizHistory.length === 0
        ? 0
        : Math.round(
            quizHistory.reduce(function(total, quiz) {
                return total + quiz.percentage;
            }, 0) / quizHistory.length
        );

    document.getElementById("averageScore").textContent = average + "%";

    const history = document.getElementById("quizHistory");
    history.innerHTML = "";

    if (quizHistory.length === 0) {
        history.textContent = "Je hebt nog geen quizzen gemaakt.";
        history.className = "empty-message";
        return;
    }

    history.className = "";

    quizHistory.slice().reverse().forEach(function(quiz) {
        const item = document.createElement("div");
        item.className = "history-item";

        const date = document.createElement("span");
        date.textContent = quiz.date;

        const score = document.createElement("strong");
        score.textContent = quiz.percentage + "%";

        item.appendChild(date);
        item.appendChild(score);

        history.appendChild(item);
    });
}


// 8. ALLES LADEN ALS DE WEBSITE OPENT

function initializeWebsite() {
    renderTasks();
    renderFlashcards();
    updateDashboard();

    if (quizHistory.length > 0) {
        const lastQuiz = quizHistory[quizHistory.length - 1];

        document.getElementById("lastQuizResult").textContent =
            lastQuiz.percentage + "% - " +
            lastQuiz.score + " van " + lastQuiz.total +
            " vragen goed.";
    }
}

initializeWebsite();
