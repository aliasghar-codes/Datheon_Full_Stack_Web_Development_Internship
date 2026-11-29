const addTaskForm = document.getElementById('add_task_form');
const taskContainer = document.querySelector('.task_container');
const NoTaskMsg = document.querySelector('.no_tasks');

const popupModalDiv = document.querySelector('.popup_modal');
const popupModalHeading = document.querySelector('.popup_modal h4');
const popupModalContent = document.querySelector('.popup_modal > p');
const popupModalCloseButton = document.querySelector('.popup_modal button');

const filterButtonForAll = document.querySelector('.filter_button_for_all');
const filterButtonForActive = document.querySelector(
    '.filter_button_for_active',
);
const filterButtonForCompleted = document.querySelector(
    '.filter_button_for_completed',
);

const searchField = document.getElementById('search_field');

const saveToLocalStorage = (data) => {
    localStorage.setItem('tasks', JSON.stringify(data));
};

const loadFromLocalStorage = () => {
    try {
        const data = JSON.parse(localStorage.getItem('tasks'));
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
};

const markComplete = () => {
    const markCompleteButtons = document.querySelectorAll(
        '.mark_complete_button',
    );

    markCompleteButtons.forEach((button) => {
        button.addEventListener('change', (event) => {
            const taskId = event.target.closest('.task').id;

            const allTasks = loadFromLocalStorage();

            const indexOfClickedTask = allTasks.findIndex(
                (task) => String(task.id) === taskId,
            );

            const statusValue = allTasks[indexOfClickedTask].status;

            if (statusValue === 'Active') {
                allTasks[indexOfClickedTask].status = 'Completed';
            } else {
                allTasks[indexOfClickedTask].status = 'Active';
            }

            saveToLocalStorage(allTasks);
            updateUI();
            filterButtonForActive.id = '';
            filterButtonForAll.id = 'filter_button_active';
            filterButtonForCompleted.id = '';
        });
    });
};

const editTask = () => {
    const editButtons = document.querySelectorAll(".edit_task_button");

    editButtons.forEach(button => {
        button.addEventListener("click", () => {
            if (document.querySelector(".task_update_button")) {
                showModal("Finish editing", "Update or cancel the task you are already editing");
                return;
            }

            const row = button.closest(".task");
            const taskInput = row.querySelector("#task_text");
            const taskCategory = row.querySelector("select");
            const taskDate = row.querySelector("#task_date");

            row.classList.remove("task_completed");

            taskInput.removeAttribute("readonly");
            taskInput.focus();

            taskInput.style.padding = ".5rem";
            taskInput.style.border = "1px solid gray";
            taskInput.style.pointerEvents = "all";
            taskInput.style.backgroundColor = "white";
            taskInput.classList.remove("line_through");

            taskCategory.style.backgroundColor = "white";
            taskCategory.style.pointerEvents = "all";
            taskCategory.style.padding = ".5rem";
            taskCategory.style.border = "1px solid gray";
            taskCategory.style.borderRadius = "0";

            taskDate.type = "date";
            taskDate.removeAttribute("readonly");
            taskDate.style.border = "1px solid gray";
            taskDate.style.pointerEvents = "all";
            taskDate.style.backgroundColor = "white";
            taskDate.style.padding = ".5rem";
            taskDate.style.width = "auto";

            const updateButton = document.createElement("button");
            updateButton.textContent = "Update";
            updateButton.classList.add("task_update_button");

            const cancelButton = document.createElement("button");
            cancelButton.textContent = "Cancel";
            cancelButton.classList.add("task_cancel_button");

            updateButton.addEventListener("click", () => {
                const title = taskInput.value.trim();

                if (!title) {
                    showModal("Error while updating", "Task title can't be empty");
                    return;
                }
                if (!taskDate.value) {
                    showModal("Error while updating", "Please select a due date");
                    return;
                }

                const tasks = loadFromLocalStorage();
                const task = tasks.find(t => String(t.id) === row.id);

                task.title = title;
                task.category = taskCategory.value;
                task.dueDate = taskDate.value;

                saveToLocalStorage(tasks);
                updateUI();
                showModal("Record Updated", "Your task updated successfully");
            });

            cancelButton.addEventListener("click", updateUI);

            row.append(updateButton, cancelButton);
            button.style.display = "none";
            row.querySelector(".delete_task_button").style.display = "none";
        });
    });
};

const deleteTask = () => {
    const deleteButtons = document.querySelectorAll('.delete_task_button');

    deleteButtons.forEach((button) => {
        button.addEventListener('click', (event) => {
            const allTasks = loadFromLocalStorage();

            const newArray = allTasks.filter(
                (task) => String(task.id) !== event.target.closest('.task').id,
            );

            saveToLocalStorage(newArray);

            updateUI();
            showModal('Record Deleted', 'Your task deleted successfully');

            filterButtonForActive.id = '';
            filterButtonForAll.id = 'filter_button_active';
            filterButtonForCompleted.id = '';
        });
    });
};

const escapeHTML = (text) =>
    String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const showTasks = (allTasks) => {
    taskContainer.innerHTML = ``;

    allTasks.forEach((taskData) => {
        taskContainer.innerHTML += `<div class="task ${taskData.status === 'Completed' ? 'task_completed' : ' '}" draggable="true" id="${taskData.id}">
                    <div>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                        >
                            <path
                                d="M8.5 7C9.32843 7 10 6.32843 10 5.5C10 4.67157 9.32843 4 8.5 4C7.67157 4 7 4.67157 7 5.5C7 6.32843 7.67157 7 8.5 7ZM8.5 13.5C9.32843 13.5 10 12.8284 10 12C10 11.1716 9.32843 10.5 8.5 10.5C7.67157 10.5 7 11.1716 7 12C7 12.8284 7.67157 13.5 8.5 13.5ZM10 18.5C10 19.3284 9.32843 20 8.5 20C7.67157 20 7 19.3284 7 18.5C7 17.6716 7.67157 17 8.5 17C9.32843 17 10 17.6716 10 18.5ZM15.5 7C16.3284 7 17 6.32843 17 5.5C17 4.67157 16.3284 4 15.5 4C14.6716 4 14 4.67157 14 5.5C14 6.32843 14.6716 7 15.5 7ZM17 12C17 12.8284 16.3284 13.5 15.5 13.5C14.6716 13.5 14 12.8284 14 12C14 11.1716 14.6716 10.5 15.5 10.5C16.3284 10.5 17 11.1716 17 12ZM15.5 20C16.3284 20 17 19.3284 17 18.5C17 17.6716 16.3284 17 15.5 17C14.6716 17 14 17.6716 14 18.5C14 19.3284 14.6716 20 15.5 20Z"
                            ></path>
                        </svg>
                        <input type="checkbox" ${taskData.status === 'Completed' ? 'checked' : ' '} class="mark_complete_button" />
                        <input
                            type="text"
                            id="task_text"
                            readonly
                            value="${escapeHTML(taskData.title)}"
                            class="${taskData.status === 'Completed' ? 'line_through' : ' '}"
                        />
                    </div>
                    <select name="" id="">
                        <option value="Work" ${taskData.category === 'Work' ? 'selected' : ''}>Work</option>
                        <option value="Personal" ${taskData.category === 'Personal' ? 'selected' : ''}>Personal</option>
                        <option value="Study" ${taskData.category === 'Study' ? 'selected' : ''}>Study</option>
                    </select>
                    <input
                        type="text"
                        readonly
                        id="task_date"
                        value="${taskData.dueDate}"
                    />
                    <button class="edit_task_button">Edit</button>
                    <button class="delete_task_button">Delete</button>
                </div>`;
    });

    markComplete();
    deleteTask();
    editTask();
};

const updateUI = () => {
    let allTasksCount = 0;
    let activeTasksCount = 0;
    let completedTasksCount = 0;

    const parsedTasks = loadFromLocalStorage();

    if (parsedTasks.length > 0) {
        showTasks(parsedTasks);

        allTasksCount = parsedTasks.length;
        parsedTasks.forEach((element) => {
            if (element.status === 'Active') {
                activeTasksCount++;
            } else if (element.status === 'Completed') {
                completedTasksCount++;
            }
        });
    }

    const date = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    });
    const day = new Date().toLocaleDateString('en-US', { weekday: 'long' });

    document.getElementById('day_date_container').innerHTML = `${day}, ${date}`;
    document.getElementById('total_active').innerHTML = activeTasksCount;
    document.getElementById('total_completed').innerHTML = completedTasksCount;

    if (allTasksCount > 0) {
        document.querySelector('.second').style.display = 'flex';
        NoTaskMsg.style.display = 'none';

        document.getElementById('filter_all_task_count').innerHTML =
            allTasksCount;
        document.getElementById('filter_active_task_count').innerHTML =
            activeTasksCount;
        document.getElementById('filter_completed_task_count').innerHTML =
            completedTasksCount;
    } else {
        document.querySelector('.second').style.display = 'none';
        NoTaskMsg.style.display = 'block';
        taskContainer.innerHTML = ``;
    }
};

popupModalCloseButton.addEventListener('click', () => {
    popupModalDiv.style.right = '-50%';
});

addTaskForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const newTaskContent = document.getElementById('task_value').value;
    const newTaskCategory = document.getElementById('task_category').value;
    const newTaskDueDate = document.getElementById('task_date').value;

    const now = new Date();
    const today =
        now.getFullYear() +
        '-' +
        String(now.getMonth() + 1).padStart(2, '0') +
        '-' +
        String(now.getDate()).padStart(2, '0');

    if (!newTaskContent) {
        showModal(
            'Error while adding a new Task',
            "New task field cant' be empty",
        );
        return;
    } else if (newTaskContent.trim().length < 3) {
        showModal(
            'Error while adding a new Task',
            "New Task length can't be less than 8 characters",
        );
        return;
    } else if (!newTaskCategory) {
        showModal(
            'Error while adding a new Task',
            'Please select a category to save a task',
        );
        return;
    } else if (!newTaskDueDate) {
        showModal(
            'Error while adding a new Task',
            'Please select a due date before adding a new task',
        );
        return;
    } else if (newTaskDueDate < today) {
        showModal(
            'Error while adding a new Task',
            'Please select a future date',
        );
        return;
    }

    const existingTasks = loadFromLocalStorage();

    if (existingTasks.length === 0) {
        const tasks = [
            {
                id: crypto.randomUUID(),
                title: newTaskContent,
                category: newTaskCategory,
                dueDate: newTaskDueDate,
                status: 'Active',
            },
        ];

        saveToLocalStorage(tasks);

        showModal('Record Added', 'Your first task added successfully');
        updateUI();
    } else {
        existingTasks.push({
            id: crypto.randomUUID(),
            title: newTaskContent,
            category: newTaskCategory,
            dueDate: newTaskDueDate,
            status: 'Active',
        });

        saveToLocalStorage(existingTasks);
        showModal('Record Added', 'Your task added successfully');
        updateUI();
    }

    document.getElementById('task_value').value = '';
    document.getElementById('task_category').value = '';
    document.getElementById('task_date').value = '';
});

const showModal = (heading, msg) => {
    popupModalHeading.innerHTML = heading;
    popupModalContent.innerHTML = msg;
    popupModalDiv.style.right = '1rem';

    setTimeout(() => {
        popupModalDiv.style.right = '-50%';
    }, 3000);
};

filterButtonForAll.addEventListener('click', () => {
    const existingTasks = loadFromLocalStorage();

    if (existingTasks.length > 0) {
        showTasks(existingTasks);
        NoTaskMsg.style.display = 'none';
    } else {
        taskContainer.innerHTML = ``;
        NoTaskMsg.style.display = 'block';
    }

    filterButtonForActive.id = '';
    filterButtonForAll.id = 'filter_button_active';
    filterButtonForCompleted.id = '';
});

filterButtonForActive.addEventListener('click', () => {
    const existingTasks = loadFromLocalStorage();

    const activeTasks = existingTasks.filter(
        (task) => task.status === 'Active',
    );

    if (activeTasks.length > 0) {
        showTasks(activeTasks);
        NoTaskMsg.style.display = 'none';
    } else {
        taskContainer.innerHTML = ``;
        NoTaskMsg.style.display = 'block';
    }

    filterButtonForActive.id = 'filter_button_active';
    filterButtonForAll.id = '';
    filterButtonForCompleted.id = '';
});

filterButtonForCompleted.addEventListener('click', () => {
    const existingTasks = loadFromLocalStorage();

    const completedTasks = existingTasks.filter(
        (task) => task.status === 'Completed',
    );

    if (completedTasks.length > 0) {
        showTasks(completedTasks);
        NoTaskMsg.style.display = 'none';
    } else {
        taskContainer.innerHTML = ``;
        NoTaskMsg.style.display = 'block';
    }

    filterButtonForActive.id = '';
    filterButtonForAll.id = '';
    filterButtonForCompleted.id = 'filter_button_active';
});

let draggableId = null;

taskContainer.addEventListener('dragstart', (event) => {
    const row = event.target.closest('.task');

    if (!row) return;

    draggableId = row.id;

    row.classList.add('dragging');
    event.dataTransfer.effectAllowed = 'move';
});

taskContainer.addEventListener('dragover', (event) => {
    event.preventDefault();

    const row = event.target.closest('.task');

    if (!row || row.id === draggableId) return;

    clearDragOver();

    row.classList.add('drag_over');
});

taskContainer.addEventListener('drop', (event) => {
    event.preventDefault();

    const row = event.target.closest('.task');
    if (!row || draggableId === null) return;

    const targetId = row.id;
    if (targetId === draggableId) return;

    const tasks = loadFromLocalStorage();

    const initialPosition = tasks.findIndex(
        (task) => task.id === String(draggableId),
    );
    const finalPosition = tasks.findIndex((task) => task.id === String(row.id));

    const [removedTask] = tasks.splice(initialPosition, 1);

    tasks.splice(finalPosition, 0, removedTask);
    saveToLocalStorage(tasks);

    showTasks(tasks);
});

taskContainer.addEventListener('dragend', (event) => {
    draggableId = null;

    document.querySelectorAll('.dragging').forEach((element) =>
        element.classList.remove('dragging'),
    );

    clearDragOver();
});

const clearDragOver = () => {
    document.querySelectorAll('.drag_over').forEach((element) =>
        element.classList.remove('drag_over'),
    );
};

searchField.addEventListener('input', (event) => {
    const query = event.target.value.trim().toLowerCase();

    const existingTasks = loadFromLocalStorage();

    const filteredTasks = existingTasks.filter((task) =>
        task.title.toLowerCase().includes(query),
    );

    showTasks(filteredTasks);
    filterButtonForActive.id = '';
    filterButtonForAll.id = 'filter_button_active';
    filterButtonForCompleted.id = '';
});

updateUI();
