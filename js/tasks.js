// Приватный массив для хранения задач 
let tasks = [];

// Инициализация задач (заменяет текущий массив на новый)
export const initializeTasks = (initialTasks) => {
    tasks = [...initialTasks];
};

// Получение всех задач 
export const getTasks = () => tasks;

// Добавление новой задачи в массив 
export const addTask = (text, priority = "medium") => {
    const task = {
        id: Date.now().toString(), // генерируем уникальный ID на основе времени
        text: text.trim(),
        completed: false, // по умолчанию задача не выполнена
        priority: priority,
        createdAt: new Date().toISOString(),
    };
    tasks.push(task); // добавляем в конец массива
    return task;
};

// Обновление приоритета задачи по ID
export const updatePriority = (id, newPriority) => {
    const task = tasks.find(t => t.id === id);
    if (task) task.priority = newPriority;
};

// Переключение статуса задачи 
export const toggleTask = (id) => {
    const task = tasks.find((t) => t.id === id);
    if (task) task.completed = !task.completed;
};

// Удаление задачи по ID (создаём новый массив без этой задачи)
export const deleteTask = (id) => {
    tasks = tasks.filter((t) => t.id !== id);
};

// Удаление всех выполненных задач
export const clearCompleted = () => {
    tasks = tasks.filter((t) => !t.completed);
};

// Фильтрация задач в зависимости от выбранного фильтра (all/active/completed)
export const getFilteredTasks = (filter) => {
    if (filter === "active") return tasks.filter((t) => !t.completed);
    if (filter === "completed") return tasks.filter((t) => t.completed);
    return tasks;
};