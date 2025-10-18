// 获取DOM元素
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const tasksCounter = document.getElementById('tasks-counter');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterBtns = document.querySelectorAll('.filter-btn');

// 任务数组
let tasks = [];
let currentFilter = 'all';

// 初始化应用
function initApp() {
    loadTasksFromLocalStorage();
    renderTasks();
    updateTasksCounter();
}

// 从本地存储加载任务
function loadTasksFromLocalStorage() {
    const storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
}

// 保存任务到本地存储
function saveTasksToLocalStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 添加新任务
function addTask(text) {
    if (text.trim() === '') return;
    
    const newTask = {
        id: Date.now().toString(),
        text: text,
        completed: false,
        createdAt: new Date()
    };
    
    tasks.unshift(newTask); // 添加到数组开头，使新任务显示在顶部
    saveTasksToLocalStorage();
    renderTasks();
    updateTasksCounter();
}

// 删除任务
function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasksToLocalStorage();
    renderTasks();
    updateTasksCounter();
}

// 切换任务完成状态
function toggleTaskStatus(taskId) {
    tasks = tasks.map(task => {
        if (task.id === taskId) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    
    saveTasksToLocalStorage();
    renderTasks();
    updateTasksCounter();
}

// 清除已完成的任务
function clearCompletedTasks() {
    tasks = tasks.filter(task => !task.completed);
    saveTasksToLocalStorage();
    renderTasks();
    updateTasksCounter();
}

// 根据过滤条件获取任务
function getFilteredTasks() {
    switch (currentFilter) {
        case 'active':
            return tasks.filter(task => !task.completed);
        case 'completed':
            return tasks.filter(task => task.completed);
        default:
            return tasks;
    }
}

// 渲染任务列表
function renderTasks() {
    const filteredTasks = getFilteredTasks();
    
    taskList.innerHTML = '';
    
    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement('li');
        emptyMessage.className = 'task-item empty-message';
        emptyMessage.textContent = currentFilter === 'all' ? 
            '没有任务，添加一个吧！' : 
            (currentFilter === 'active' ? '没有进行中的任务' : '没有已完成的任务');
        taskList.appendChild(emptyMessage);
        return;
    }
    
    filteredTasks.forEach(task => {
        const taskItem = document.createElement('li');
        taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskItem.dataset.id = task.id;
        
        taskItem.innerHTML = `
            <label class="task-checkbox">
                <input type="checkbox" ${task.completed ? 'checked' : ''}>
                <span class="checkmark"></span>
            </label>
            <span class="task-text">${task.text}</span>
            <button class="delete-btn">
                <i class="fas fa-trash"></i>
            </button>
        `;
        
        // 添加事件监听器
        const checkbox = taskItem.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => toggleTaskStatus(task.id));
        
        const deleteBtn = taskItem.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));
        
        taskList.appendChild(taskItem);
    });
}

// 更新任务计数器
function updateTasksCounter() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    const activeTasks = totalTasks - completedTasks;
    
    let counterText = '';
    if (currentFilter === 'all') {
        counterText = `${totalTasks} 个任务，${activeTasks} 个进行中`;
    } else if (currentFilter === 'active') {
        counterText = `${activeTasks} 个进行中`;
    } else {
        counterText = `${completedTasks} 个已完成`;
    }
    
    tasksCounter.textContent = counterText;
}

// 设置过滤器
function setFilter(filter) {
    currentFilter = filter;
    
    // 更新过滤按钮状态
    filterBtns.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderTasks();
    updateTasksCounter();
}

// 事件监听器
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask(taskInput.value);
    taskInput.value = '';
    taskInput.focus();
});

clearCompletedBtn.addEventListener('click', clearCompletedTasks);

// 数据导入导出事件监听器
document.getElementById('export-btn').addEventListener('click', exportTasks);
document.getElementById('import-btn').addEventListener('click', () => {
    document.getElementById('import-input').click();
});
document.getElementById('import-input').addEventListener('change', importTasks);

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});

// 数据导入导出功能
function exportTasks() {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `todolist-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
}

function importTasks(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedTasks = JSON.parse(e.target.result);
            if (Array.isArray(importedTasks)) {
                tasks = importedTasks;
                saveTasksToLocalStorage();
                renderTasks();
                updateTasksCounter();
                alert('数据导入成功！');
            } else {
                alert('文件格式不正确！');
            }
        } catch (error) {
            alert('文件解析失败，请检查文件格式！');
        }
    };
    reader.readAsText(file);
}

// 添加键盘快捷键支持
document.addEventListener('keydown', (e) => {
    // Ctrl+Enter 快速添加任务
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        taskInput.focus();
    }
    
    // Ctrl+S 导出数据
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        exportTasks();
    }
});

// 添加数据备份提醒
function checkBackupReminder() {
    const lastBackup = localStorage.getItem('lastBackupDate');
    const today = new Date().toDateString();
    
    if (!lastBackup || lastBackup !== today) {
        if (tasks.length > 5) {
            setTimeout(() => {
                if (confirm('您有很多任务，是否要备份数据？')) {
                    exportTasks();
                    localStorage.setItem('lastBackupDate', today);
                }
            }, 5000);
        }
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    initApp();
    checkBackupReminder();
});