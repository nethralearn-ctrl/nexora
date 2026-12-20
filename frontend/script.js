
// TASK PLANNER - CONNECTED TO SQL

const API_URL = "http://127.0.0.1:5000";

let tasks = [];

const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");

async function loadTasks() {
    try {
        const response = await fetch(`${API_URL}/tasks`);
        if (!response.ok) throw new Error("Could not load tasks");

        tasks = await response.json();
        displayTasks();
    } catch (error) {
        console.error(error);
        alert("Could not connect to the database. Check Flask.");
    }
}

document.getElementById("add-task").addEventListener("click", async function () {
    const taskName = taskInput.value.trim();

    if (!taskName) {
        alert("Please enter a task!");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/tasks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ task_name: taskName })
        });

        if (!response.ok) throw new Error("Task could not be saved");

        taskInput.value = "";
        await loadTasks();
    } catch (error) {
        alert("Unable to save task. Check Flask.");
        console.error(error);
    }
});

function displayTasks() {
    taskList.innerHTML = "";

    tasks.forEach((task) => {
        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(task.completed);
        checkbox.style.width = "auto";

        checkbox.addEventListener("change", async function () {
            try {
                const response = await fetch(`${API_URL}/tasks/${task.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ completed: checkbox.checked })
                });

                if (!response.ok) throw new Error("Update failed");

                await loadTasks();
            } catch (error) {
                alert("Could not update task.");
                console.error(error);
            }
        });

        li.appendChild(checkbox);
        li.append(" " + task.task_name);
        taskList.appendChild(li);
    });

    updateProgress();
}

function updateProgress() {
    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.length - completed;

    document.getElementById("completed-count").textContent = completed;
    document.getElementById("pending-count").textContent = pending;

    const progress = tasks.length === 0
        ? 0
        : Math.round((completed / tasks.length) * 100);

    document.getElementById("progress").textContent = progress + "%";

    document.getElementById("achievement-message").textContent =
        completed > 0
        ? "Amazing! You completed " + completed + " task(s)."
        : "Complete your first task to begin your achievements!";
}

// Load saved tasks when the website opens
loadTasks();


 // SMART STUDY RECOMMENDATIONS

document.getElementById("generate-plan").addEventListener("click", function () {

    const pendingTasks = tasks.filter(task => !task.completed);
    const completedTasks = tasks.filter(task => task.completed);

    const recommendation = document.getElementById("recommendation");

    if (tasks.length === 0) {
        recommendation.textContent =
            "Start by adding your study tasks to your planner.";
        return;
    }

    if (pendingTasks.length === 0) {
        recommendation.textContent =
            "Excellent! All your tasks are completed. Plan your next learning goal!";
        return;
    }

    const nextTask = pendingTasks[0];

    recommendation.textContent =
        "Your next priority is: " + nextTask.task_name +
        ". You have " + pendingTasks.length +
        " pending task(s) and " + completedTasks.length +
        " completed task(s). Focus on one task at a time and take short breaks.";
});


// STRESS MONITOR
document.getElementById("mood").addEventListener("change", function () {
    const mood = this.value;
    const message = document.getElementById("mood-message");

    const messages = {
        calm: "Great! Maintain your steady learning pace.",
        okay: "Good! Keep going one step at a time.",
        stressed: "Take a short break and divide your work into smaller tasks.",
        tired: "Consider resting before your next study session."
    };

    message.textContent = messages[mood] || "";
});

// STUDY TIMER

let timeLeft = 25 * 60;
let timerInterval = null;

const timerDisplay = document.getElementById("timer-display");
const hoursInput = document.getElementById("timer-hours");
const minutesInput = document.getElementById("timer-minutes");
const secondsInput = document.getElementById("timer-seconds");

function updateTimerDisplay() {
    const hours = Math.floor(timeLeft / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);
    const seconds = timeLeft % 60;

    timerDisplay.textContent =
        String(hours).padStart(2, "0") + ":" +
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

document.getElementById("start-timer").addEventListener("click", function () {
    if (timerInterval !== null) return;

    if (timeLeft <= 0) {
        timeLeft =
            (Number(hoursInput.value) * 3600) +
            (Number(minutesInput.value) * 60) +
            Number(secondsInput.value);
    }

    if (timeLeft <= 0) {
        alert("Please set a timer first!");
        return;
    }

    timerInterval = setInterval(function () {
        timeLeft--;
        updateTimerDisplay();

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            alert("Study session completed!");
        }
    }, 1000);
});

document.getElementById("pause-timer").addEventListener("click", function () {
    clearInterval(timerInterval);
    timerInterval = null;
});

document.getElementById("reset-timer").addEventListener("click", function () {
    clearInterval(timerInterval);
    timerInterval = null;

    timeLeft =
        (Number(hoursInput.value) * 3600) +
        (Number(minutesInput.value) * 60) +
        Number(secondsInput.value);

    updateTimerDisplay();
});

[hoursInput, minutesInput, secondsInput].forEach(input => {
    input.addEventListener("change", function () {
        clearInterval(timerInterval);
        timerInterval = null;

        let hours = Math.max(0, Math.min(99, Number(hoursInput.value) || 0));
        let minutes = Math.max(0, Math.min(59, Number(minutesInput.value) || 0));
        let seconds = Math.max(0, Math.min(59, Number(secondsInput.value) || 0));

        hoursInput.value = hours;
        minutesInput.value = minutes;
        secondsInput.value = seconds;

        timeLeft = hours * 3600 + minutes * 60 + seconds;
        updateTimerDisplay();
    });
});

updateTimerDisplay();

// SMART REVISION
document.getElementById("generate-revision").addEventListener("click", function () {
    const pendingTasks = tasks.filter(task => !task.completed);
    const suggestion = document.getElementById("revision-suggestion");

    if (tasks.length === 0) {
        suggestion.textContent = "Add study tasks first to receive revision suggestions.";
    } else if (pendingTasks.length === 0) {
        suggestion.textContent = "All tasks are completed. Review your completed topics to strengthen your learning.";
    } else {
        suggestion.textContent = "Start revising: " + pendingTasks[0].task_name + ". Then review your other pending topics.";
    }
});

function enterWebsite() {
    const name = document.getElementById("user-name").value.trim();

    if (name === "") {
        alert("Please enter your name!");
        return;
    }

    document.getElementById("welcome-screen").style.display = "none";

    const welcomeHeading = document.querySelector(".welcome h1");

    if (welcomeHeading) {
        welcomeHeading.textContent = "Welcome, " + name + "!";
    }
}