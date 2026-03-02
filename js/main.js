// Импорт функций для работы с хранилищем LocalStorage/SessionStorage
import { loadTasks, saveTasks, loadFilter, saveFilter } from "./storage.js";

// Импорт функций для управления задачами 
import {
    initializeTasks,
    getTasks,
    addTask,
    toggleTask,
    deleteTask,
    clearCompleted,
    getFilteredTasks,
} from "./tasks.js";

// Импорт функций для работы с сервером Fetch API
import {
    fetchSampleTasks,
    createTaskOnServer,
    updateTaskOnServer,
    deleteTaskOnServer,
} from "./api.js";

// Загружаем сохраненный фильтр из SessionStorage
let currentFilter = loadFilter();

// Получаем ссылки на элементы DOM
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const filtersContainer = document.getElementById("filters");
const stats = document.getElementById("stats");
const loadSamplesBtn = document.getElementById("loadSamples");
const clearCompletedBtn = document.getElementById("clearCompleted");

// Загружаем задачи из LocalStorage и инициализируем состояние
initializeTasks(loadTasks());
// Отрисовываем задачи на странице
renderTasks();

// Делегирование событий: отслеживаем изменение чекбоксов во всем списке
taskList.addEventListener("change", (e) => {
    if (e.target.type !== "checkbox") return;
    const li = e.target.closest("li");
    if (!li) return;
    const id = li.dataset.id;

    toggleTask(id);
    const task = getTasks().find((t) => t.id === id);
    if (task)
        updateTaskOnServer(id.replace("server-", ""), task.completed).catch(
            () => {}
        );

    saveAndRender();
});

// Делегирование событий: обрабатываем клики по кнопкам удаления
taskList.addEventListener("click", (e) => {
    if (!e.target.closest(".delete-btn")) return;
    const li = e.target.closest("li");
    if (!li) return;
    const id = li.dataset.id;

    deleteTask(id);
    deleteTaskOnServer(id.replace("server-", "")).catch(() => {});

    saveAndRender();
});

// Обработка отправки формы
taskForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;

    const priority = document.getElementById("prioritySelect").value;

    addTask(text, priority);

    try {
        await createTaskOnServer(text);
    } catch (err) {
        console.warn("Не удалось сохранить на сервере", err);
    }

    taskInput.value = "";
    document.getElementById("prioritySelect").value = "medium";

    saveAndRender();
});

// Делегирование событий на контейнере фильтров
filtersContainer.addEventListener("click", (e) => {
    if (!e.target.dataset.filter) return;
    currentFilter = e.target.dataset.filter;
    saveFilter(currentFilter);

    document.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.filter === currentFilter);
    });

    renderTasks();
});

// Асинхронная загрузка задач с сервера Fetch API
loadSamplesBtn.addEventListener("click", async () => {
    loadSamplesBtn.disabled = true;
    loadSamplesBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Загрузка...`;

    try {
        const data = await fetchSampleTasks();

        const currentTasks = getTasks();
        const existingTexts = new Set(
            currentTasks.map((t) => t.text.toLowerCase().trim())
        );

        let addedCount = 0;

        data.forEach((item) => {
            const norm = item.title.toLowerCase().trim();
            if (!existingTexts.has(norm)) {
                const task = addTask(item.title, "medium");
                task.completed = item.completed;
                task.id = `server-${item.id}`;
                existingTexts.add(norm);
                addedCount++;
            }
        });

        if (addedCount === 0) {
            alert("Все задачи уже загружены – дубликаты пропущены");
        } else {
            alert(`Добавлено ${addedCount} новых задач`);
        }

        saveAndRender();
    } catch (err) {
        alert("Ошибка загрузки: " + err.message);
    } finally {
        loadSamplesBtn.disabled = false;
        loadSamplesBtn.innerHTML = `<i class="fas fa-cloud-download-alt"></i> Загрузить`;
    }
});

// Обработчик для кнопки очистки выполненных задач
clearCompletedBtn.addEventListener("click", () => {
    if (confirm("Очистить выполненные?")) {
        clearCompleted();
        saveAndRender();
    }
});

// Сохраняет задачи в LocalStorage и обновляет отображение
function saveAndRender() {
    saveTasks(getTasks());
    renderTasks();
}

// Функция отрисовки задач с учетом текущего фильтра
function renderTasks() {
    const filteredTasks = getFilteredTasks(currentFilter);
    taskList.innerHTML = "";

    const priorityColors = {
        high: "bg-red-600",
        medium: "bg-amber-500",
        low: "bg-emerald-600"
    };

    filteredTasks.forEach((task) => {
        const li = document.createElement("li");
        li.dataset.id = task.id;
        li.className = `group flex rounded-2xl overflow-hidden bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/50 transition-all cursor-pointer`;

        const priorityClass = priorityColors[task.priority] || "bg-zinc-600";

        li.innerHTML = `<div class="w-2 flex-shrink-0 ${priorityClass}"></div>
        <div class="flex-1 flex items-center gap-4 px-5 py-5">
            <input type="checkbox" class="w-6 h-6 accent-emerald-500 cursor-pointer" ${task.completed ? "checked" : ""} />
            <div class="flex-1">
                <span class="task-text text-lg ${task.completed ? "task-completed" : ""}">
                    ${task.text}
                </span>
            </div>

            <button class="delete-btn text-red-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition pointer-events-auto">
                <i class="fas fa-trash text-xl"></i>
            </button>
        </div>`;

        // Обработка двойного клика для редактирования приоритета
        li.addEventListener("dblclick", (e) => {
            if (e.target.type === "checkbox" || e.target.closest(".delete-btn")) {
                return;
            }
            startPriorityEdit(task, li, li.querySelector(".task-text"));
        });

        taskList.appendChild(li);
    });

    const all = getTasks();
    const done = all.filter((t) => t.completed).length;
    stats.textContent = `${all.length} задач • ${done} выполнено`;
}

// Функция для редактирования приоритета задачи по двойному клику
function startPriorityEdit(task, li, taskTextElement) {
    const select = document.createElement("select");
    select.className = "ml-3 bg-zinc-800 border border-zinc-600 rounded px-3 py-1.5 text-base text-zinc-100 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 min-w-[110px] shadow-sm";

    ["low", "medium", "high"].forEach((p) => {
        const opt = document.createElement("option");
        opt.value = p;
        opt.textContent = p.charAt(0).toUpperCase() + p.slice(1);
        if (p === task.priority) opt.selected = true;
        select.appendChild(opt);
    });

    taskTextElement.insertAdjacentElement("afterend", select);
    select.focus();

    const savePriority = () => {
        const newPriority = select.value;
        if (newPriority !== task.priority) {
            task.priority = newPriority;
            saveAndRender();
        }
        select.remove();
    };

    select.addEventListener("change", savePriority);
    select.addEventListener("blur", savePriority);
    select.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            savePriority();
        }
        if (e.key === "Escape") {
            select.remove();
        }
    });
}