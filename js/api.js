// URL для запросов к JSONPlaceholder
const API_URL = "https://jsonplaceholder.typicode.com/todos";

// Асинхронная функция для получения задач с сервера Fetch API
export async function fetchSampleTasks() {
    const res = await fetch(`${API_URL}?_limit=10`);
    if (!res.ok) throw new Error("Ошибка сервера");
    return await res.json();
}

// Отправляем POST запрос для создания задачи через Fetch API
export async function createTaskOnServer(text) {
    const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: text, completed: false, userId: 1 })
    });
    return await res.json();
}

// Используем PATCH запрос для частичного обновления задачи
export async function updateTaskOnServer(id, completed) {
    await fetch(`${API_URL}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed })
    });
}

// DELETE запрос для удаления задачи с сервера по её ID
export async function deleteTaskOnServer(id) {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
}