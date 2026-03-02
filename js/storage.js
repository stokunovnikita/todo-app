// Ключи для хранения данных в LocalStorage и SessionStorage
export const STORAGE_KEY = "todo_tasks"; // для задач
export const FILTER_KEY = "todo_filter"; // для выбранного фильтра

// Загрузка задач из LocalStorage (если нет - возвращаем пустой массив)
export const loadTasks = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
};

// Тут ошибка - использован getItem вместо setItem
// export const saveTasks = (tasks) => {
    // localStorage.getItem(STORAGE_KEY, JSON.stringify(tasks));
// };

// Исправленный вариант:
 export const saveTasks = (tasks) => {
     localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
 };

// Загрузка фильтра из SessionStorage (если нет - возвращаем all)
export const loadFilter = () => sessionStorage.getItem(FILTER_KEY) || "all";

// Сохранение выбранного фильтра в SessionStorage
export const saveFilter = (filter) =>
    sessionStorage.setItem(FILTER_KEY, filter);