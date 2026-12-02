
// Alle taken ophalen uit LocalStorage
let tasks = JSON.parse(localStorage.getItem("studyTasks")) || [];

// Elementen uit HTML ophalen
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");

// Nieuwe taak toevoegen
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("taskName").value;
    const subject = document.getElementById("taskSubject").value;
    const date = document.getElementById("taskDate").value;

    const newTask = {
        id: Date.now(),
        name: name,
        subject: subject,
        date: date,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    showTasks();

    taskForm.reset();
});

// Taken opslaan
function saveTasks() {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
}

// Alle taken weergeven
function showTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.textContent = "Je hebt nog geen taken toegevoegd.";
    }

    tasks.forEach(function(task) {
        const taskCard = document.createElement("div");
        taskCard.className = "task-card";

        const taskTitle = document.createElement("h3");
        taskTitle.textContent = task.name;

        const taskInfo = document.createElement("p");
        taskInfo.textContent = task.subject + " - Deadline: " + task.date;

        const completeLabel = document.createElement("label");
        const completeCheckbox = document.createElement("input");

        completeCheckbox.type = "checkbox";
        completeCheckbox.checked = task.completed;

        completeCheckbox.addEventListener("change", function() {
            task.completed = completeCheckbox.checked;
            saveTasks();
            showTasks();
        });

        completeLabel.appendChild(completeCheckbox);
        completeLabel.append(" Afgerond");

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Verwijderen";

        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        if (task.completed) {
            taskTitle.classList.add("completed");
        }

        taskCard.appendChild(taskTitle);
        taskCard.appendChild(taskInfo);
        taskCard.appendChild(completeLabel);
        taskCard.appendChild(deleteButton);

        taskList.appendChild(taskCard);
    });
}

// Een taak verwijderen
function deleteTask(id) {
    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveTasks();
    showTasks();
}

// Taken direct weergeven als de website opent
showTasks();
