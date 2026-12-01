
/* =================================
   STUDYFLOW - JAVASCRIPT
   Sistema de organização escolar
================================= */

// 1. ARMAZENAMENTO
const STORAGE = {
    tasks: "studyflow_tasks",
    subjects: "studyflow_subjects",
    theme: "studyflow_theme"
};

function loadData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// 2. DADOS DO SISTEMA
let tasks = loadData(STORAGE.tasks);
let subjects = loadData(STORAGE.subjects);

// 3. ELEMENTOS HTML
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const taskPriority = document.getElementById("taskPriority");
const taskList = document.getElementById("taskList");

const subjectForm = document.getElementById("subjectForm");
const subjectInput = document.getElementById("subjectInput");
const subjectList = document.getElementById("subjectList");

// 4. GERENCIADOR DE TAREFAS
function addTask(name, date, priority) {
    if (!name.trim()) return;

    const task = {
        id: Date.now(),
        name: name.trim(),
        date: date || "",
        priority: priority || "normal",
        completed: false
    };

    tasks.push(task);

    saveData(STORAGE.tasks, tasks);
    renderTasks();
    updateDashboard();
}

function completeTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveData(STORAGE.tasks, tasks);
    renderTasks();
    updateDashboard();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveData(STORAGE.tasks, tasks);
    renderTasks();
    updateDashboard();
}

// 5. MOSTRAR TAREFAS
function renderTasks() {
    if (!taskList) return;

    taskList.replaceChildren();

    if (tasks.length === 0) {
        const message = document.createElement("p");
        message.textContent = "Nenhuma tarefa cadastrada.";
        taskList.appendChild(message);
        return;
    }

    tasks.forEach(task => {
        const item = document.createElement("li");
        item.className = "task-item";

        const name = document.createElement("span");
        name.textContent = task.name;

        if (task.completed) {
            name.style.textDecoration = "line-through";
        }

        const details = document.createElement("small");
        details.textContent =
            `${task.date ? "Prazo: " + task.date : "Sem prazo"} | Prioridade: ${task.priority}`;

        const completeButton = document.createElement("button");
        completeButton.textContent =
            task.completed ? "Reabrir" : "Concluir";

        completeButton.addEventListener("click", () => {
            completeTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Excluir";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        item.append(name, details, completeButton, deleteButton);
        taskList.appendChild(item);
    });
}

// 6. FORMULÁRIO DE TAREFAS
if (taskForm) {
    taskForm.addEventListener("submit", event => {
        event.preventDefault();

        addTask(
            taskInput.value,
            taskDate?.value,
            taskPriority?.value
        );

        taskForm.reset();
    });
}

// 7. GERENCIADOR DE MATÉRIAS
function addSubject(name) {
    if (!name.trim()) return;

    const subject = {
        id: Date.now(),
        name: name.trim()
    };

    subjects.push(subject);

    saveData(STORAGE.subjects, subjects);
    renderSubjects();
}

function deleteSubject(id) {
    subjects = subjects.filter(subject => subject.id !== id);

    saveData(STORAGE.subjects, subjects);
    renderSubjects();
}

function renderSubjects() {
    if (!subjectList) return;

    subjectList.replaceChildren();

    if (subjects.length === 0) {
        const message = document.createElement("p");
        message.textContent = "Nenhuma matéria cadastrada.";
        subjectList.appendChild(message);
        return;
    }

    subjects.forEach(subject => {
        const item = document.createElement("li");

        const name = document.createElement("span");
        name.textContent = subject.name;

        const button = document.createElement("button");
        button.textContent = "Excluir";

        button.addEventListener("click", () => {
            deleteSubject(subject.id);
        });

        item.append(name, button);
        subjectList.appendChild(item);
    });
}

// 8. FORMULÁRIO DE MATÉRIAS
if (subjectForm) {
    subjectForm.addEventListener("submit", event => {
        event.preventDefault();

        addSubject(subjectInput.value);
        subjectForm.reset();
    });
}

// 9. DASHBOARD E ESTATÍSTICAS
function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const totalElement = document.getElementById("totalTasks");
    const completedElement = document.getElementById("completedTasks");
    const pendingElement = document.getElementById("pendingTasks");

    if (totalElement) totalElement.textContent = total;
    if (completedElement) completedElement.textContent = completed;
    if (pendingElement) pendingElement.textContent = pending;

    const percentage = total
        ? Math.round((completed / total) * 100)
        : 0;

    const progressElement = document.getElementById("studyProgress");

    if (progressElement) {
        progressElement.textContent = percentage + "%";
    }
}

// 10. NAVEGAÇÃO DO MENU
document.querySelectorAll("[data-section-target]").forEach(button => {
    button.addEventListener("click", () => {
        const target = button.dataset.sectionTarget;

        document.querySelectorAll("[data-section]").forEach(section => {
            section.hidden = section.dataset.section !== target;
        });

        document.querySelectorAll("[data-section-target]").forEach(link => {
            link.classList.toggle("active", link === button);
        });
    });
});

// 11. TEMA CLARO E ESCURO
function applyTheme(theme) {
    document.body.classList.toggle("light-mode", theme === "light");

    localStorage.setItem(STORAGE.theme, theme);
}

const savedTheme = localStorage.getItem(STORAGE.theme) || "dark";
applyTheme(savedTheme);

document.querySelectorAll("[data-theme-toggle]").forEach(button => {
    button.addEventListener("click", () => {
        const currentTheme =
            document.body.classList.contains("light-mode")
                ? "light"
                : "dark";

        applyTheme(currentTheme === "dark" ? "light" : "dark");
    });
});

// 12. TEMPORIZADOR POMODORO
let pomodoroSeconds = 25 * 60;
let pomodoroInterval = null;

function updatePomodoroDisplay() {
    const display = document.getElementById("pomodoroDisplay");
    if (!display) return;

    const minutes = Math.floor(pomodoroSeconds / 60);
    const seconds = pomodoroSeconds % 60;

    display.textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function startPomodoro() {
    if (pomodoroInterval) return;

    pomodoroInterval = setInterval(() => {
        if (pomodoroSeconds > 0) {
            pomodoroSeconds--;
            updatePomodoroDisplay();
        } else {
            clearInterval(pomodoroInterval);
            pomodoroInterval = null;
            alert("Tempo de estudo concluído!");
        }
    }, 1000);
}

function pausePomodoro() {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
}

function resetPomodoro() {
    pausePomodoro();
    pomodoroSeconds = 25 * 60;
    updatePomodoroDisplay();
}

document.getElementById("pomodoroStart")
    ?.addEventListener("click", startPomodoro);

document.getElementById("pomodoroPause")
    ?.addEventListener("click", pausePomodoro);

document.getElementById("pomodoroReset")
    ?.addEventListener("click", resetPomodoro);

// 13. INICIALIZAÇÃO
function initStudyFlow() {
    renderTasks();
    renderSubjects();
    updateDashboard();
    updatePomodoroDisplay();

    console.log("StudyFlow iniciado com sucesso!");
}

document.addEventListener("DOMContentLoaded", initStudyFlow);
