
/* =====================================
   STUDYFLOW - SISTEMA PRINCIPAL
===================================== */

// ELEMENTOS E ARMAZENAMENTO

const getElement = (id) => document.getElementById(id);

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

let tasks = loadData("studyflow_tasks");
let subjects = loadData("studyflow_subjects");


// =====================================
// 1. NAVEGAÇÃO
// =====================================

function navigateTo(sectionName) {
    document.querySelectorAll("[data-section]").forEach(section => {
        section.hidden = section.dataset.section !== sectionName;
    });

    document.querySelectorAll("[data-section-target]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.sectionTarget === sectionName
        );
    });
}

document.querySelectorAll("[data-section-target]").forEach(button => {
    button.addEventListener("click", () => {
        navigateTo(button.dataset.sectionTarget);
    });
});


// =====================================
// 2. SISTEMA DE TAREFAS
// =====================================

function addTask(name, date, priority) {
    if (!name.trim()) return;

    const task = {
        id: Date.now() + Math.random(),
        name: name.trim(),
        date,
        priority,
        completed: false
    };

    tasks.push(task);

    saveData("studyflow_tasks", tasks);

    renderTasks();
    updateDashboard();
}

function completeTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            task.completed = !task.completed;
        }

        return task;
    });

    saveData("studyflow_tasks", tasks);

    renderTasks();
    updateDashboard();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveData("studyflow_tasks", tasks);

    renderTasks();
    updateDashboard();
}


// CRIAR ELEMENTOS DE FORMA SEGURA

function createTaskElement(task) {
    const item = document.createElement("li");

    item.className = "task-item";

    if (task.completed) {
        item.classList.add("completed");
    }

    const information = document.createElement("div");

    const name = document.createElement("p");
    name.className = "task-name";
    name.textContent = task.name;

    const details = document.createElement("span");
    details.className = "task-details";

    const dateText = task.date
        ? `Prazo: ${task.date}`
        : "Sem prazo";

    details.textContent =
        `${dateText} • Prioridade: ${task.priority}`;

    information.append(name, details);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const completeButton = document.createElement("button");
    completeButton.className = "small-button";
    completeButton.textContent = task.completed
        ? "Reabrir"
        : "Concluir";

    completeButton.addEventListener("click", () => {
        completeTask(task.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "small-button delete-button";
    deleteButton.textContent = "Excluir";

    deleteButton.addEventListener("click", () => {
        deleteTask(task.id);
    });

    actions.append(completeButton, deleteButton);
    item.append(information, actions);

    return item;
}


// MOSTRAR TAREFAS

function renderTasks() {
    const list = getElement("taskList");
    const recentList = getElement("recentTasks");

    if (!list || !recentList) return;

    list.replaceChildren();
    recentList.replaceChildren();

    const sortedTasks = [...tasks].sort((a, b) => {
        return Number(a.completed) - Number(b.completed);
    });

    if (sortedTasks.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "Nenhuma tarefa cadastrada.";

        list.appendChild(message);
        recentList.appendChild(message.cloneNode(true));
    } else {
        sortedTasks.forEach(task => {
            list.appendChild(createTaskElement(task));
        });

        sortedTasks.slice(-4).reverse().forEach(task => {
            const item = document.createElement("div");
            item.className = "recent-item";

            const name = document.createElement("span");
            name.className = "task-name";
            name.textContent = task.name;

            const status = document.createElement("span");
            status.className = "task-details";
            status.textContent = task.completed
                ? "Concluída"
                : "Pendente";

            item.append(name, status);
            recentList.appendChild(item);
        });
    }

    const count = getElement("taskCount");

    if (count) {
        count.textContent =
            `${tasks.length} ${tasks.length === 1 ? "tarefa" : "tarefas"}`;
    }
}


// FORMULÁRIO DE TAREFAS

getElement("taskForm").addEventListener("submit", event => {
    event.preventDefault();

    addTask(
        getElement("taskInput").value,
        getElement("taskDate").value,
        getElement("taskPriority").value
    );

    event.target.reset();
});


// =====================================
// 3. SISTEMA DE MATÉRIAS
// =====================================

function addSubject(name) {
    if (!name.trim()) return;

    const alreadyExists = subjects.some(subject =>
        subject.name.toLowerCase() === name.trim().toLowerCase()
    );

    if (alreadyExists) {
        alert("Essa matéria já foi cadastrada.");
        return;
    }

    subjects.push({
        id: Date.now() + Math.random(),
        name: name.trim()
    });

    saveData("studyflow_subjects", subjects);

    renderSubjects();
    updateDashboard();
}

function deleteSubject(id) {
    subjects = subjects.filter(subject => subject.id !== id);

    saveData("studyflow_subjects", subjects);

    renderSubjects();
    updateDashboard();
}

function renderSubjects() {
    const list = getElement("subjectList");

    if (!list) return;

    list.replaceChildren();

    if (subjects.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "Nenhuma matéria cadastrada.";

        list.appendChild(message);
        return;
    }

    subjects.forEach(subject => {
        const item = document.createElement("li");
        item.className = "subject-item";

        const name = document.createElement("span");
        name.className = "subject-name";
        name.textContent = subject.name;

        const button = document.createElement("button");
        button.className = "small-button delete-button";
        button.textContent = "Excluir";

        button.addEventListener("click", () => {
            deleteSubject(subject.id);
        });

        item.append(name, button);
        list.appendChild(item);
    });
}

getElement("subjectForm").addEventListener("submit", event => {
    event.preventDefault();

    addSubject(getElement("subjectInput").value);

    event.target.reset();
});


// =====================================
// 4. DASHBOARD
// =====================================

function updateDashboard() {
    const total = tasks.length;

    const completed = tasks.filter(task =>
        task.completed
    ).length;

    const pending = total - completed;

    const percentage = total > 0
        ? Math.round((completed / total) * 100)
        : 0;

    getElement("totalTasks").textContent = total;
    getElement("completedTasks").textContent = completed;
    getElement("pendingTasks").textContent = pending;
    getElement("totalSubjects").textContent = subjects.length;

    getElement("studyProgress").textContent =
        `${percentage}%`;

    const degrees = percentage * 3.6;

    getElement("progressCircle").style.background =
        `conic-gradient(
            var(--primary) ${degrees}deg,
            var(--surface-hover) ${degrees}deg
        )`;
}


// =====================================
// 5. TEMA CLARO E ESCURO
// =====================================

function applyTheme(theme) {
    document.body.classList.toggle(
        "light-mode",
        theme === "light"
    );

    localStorage.setItem("studyflow_theme", theme);
}

const savedTheme =
    localStorage.getItem("studyflow_theme") || "dark";

applyTheme(savedTheme);

document.querySelectorAll("[data-theme-toggle]").forEach(button => {
    button.addEventListener("click", () => {
        const isLight =
            document.body.classList.contains("light-mode");

        applyTheme(isLight ? "dark" : "light");
    });
});


// =====================================
// 6. POMODORO
// =====================================

let pomodoroSeconds = 25 * 60;
let pomodoroInterval = null;

function updatePomodoroDisplay() {
    const minutes = Math.floor(pomodoroSeconds / 60);
    const seconds = pomodoroSeconds % 60;

    getElement("pomodoroDisplay").textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function startPomodoro() {
    if (pomodoroInterval !== null) return;

    if (pomodoroSeconds <= 0) return;

    pomodoroInterval = setInterval(() => {
        pomodoroSeconds--;

        updatePomodoroDisplay();

        if (pomodoroSeconds <= 0) {
            pausePomodoro();
            alert("Parabéns! Sua sessão de estudo terminou.");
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

getElement("pomodoroStart").addEventListener(
    "click",
    startPomodoro
);

getElement("pomodoroPause").addEventListener(
    "click",
    pausePomodoro
);

getElement("pomodoroReset").addEventListener(
    "click",
    resetPomodoro
);


// =====================================
// 7. INICIALIZAÇÃO DO SISTEMA
// =====================================

function initStudyFlow() {
    navigateTo("dashboard");

    renderTasks();
    renderSubjects();

    updateDashboard();
    updatePomodoroDisplay();

    console.log("StudyFlow iniciado com sucesso!");
}

initStudyFlow();
