document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const tabBtns = document.querySelectorAll('.tab-btn');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';

    function updateCounts() {
        const counts = {
            all: tasks.length,
            active: tasks.filter(t => !t.completed && !t.deleted).length,
            completed: tasks.filter(t => t.completed && !t.deleted).length,
            trash: tasks.filter(t => t.deleted).length
        };

        document.getElementById('countAll').textContent = counts.all;
        document.getElementById('countActive').textContent = counts.active;
        document.getElementById('countCompleted').textContent = counts.completed;
        document.getElementById('countTrash').textContent = counts.trash;
    }

    function renderTasks() {
        taskList.innerHTML = '';

        let filtered = tasks;
        if (currentFilter === 'active') filtered = tasks.filter(t => !t.completed && !t.deleted);
        else if (currentFilter === 'completed') filtered = tasks.filter(t => t.completed && !t.deleted);
        else if (currentFilter === 'trash') filtered = tasks.filter(t => t.deleted);

        filtered.forEach((task, idx) => {
            const originalIndex = tasks.indexOf(task);
            const li = document.createElement('li');
            li.classList.toggle('completed', task.completed);
            li.classList.toggle('trashed', task.deleted);

            const actions = task.deleted
                ? `
                    <button class="restore-btn" onclick="restoreTask(${originalIndex})">Restore</button>
                    <button class="perma-delete-btn" onclick="permaDeleteTask(${originalIndex})">Delete Forever</button>
                `
                : `
                    <button class="delete-btn" onclick="softDeleteTask(${originalIndex})">Delete</button>
                `;

            li.innerHTML = `
                <span class="task-text" onclick="toggleComplete(${originalIndex})">${task.name}</span>
                <div class="task-actions">${actions}</div>
            `;
            taskList.appendChild(li);
        });

        updateCounts();
    }

    function addTask() {
        const text = taskInput.value.trim();
        if (text === '') return;

        tasks.push({
            name: text,
            completed: false,
            deleted: false
        });

        localStorage.setItem('tasks', JSON.stringify(tasks));
        taskInput.value = '';
        renderTasks();
    }

    window.toggleComplete = function(index) {
        if (!tasks[index].deleted) {
            tasks[index].completed = !tasks[index].completed;
            localStorage.setItem('tasks', JSON.stringify(tasks));
            renderTasks();
        }
    };

    window.softDeleteTask = function(index) {
        tasks[index].deleted = true;
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    };

    window.restoreTask = function(index) {
        tasks[index].deleted = false;
        tasks[index].completed = false;
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    };

    window.permaDeleteTask = function(index) {
        tasks.splice(index, 1);
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    };

    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);

    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    // Initial load
    renderTasks();
});