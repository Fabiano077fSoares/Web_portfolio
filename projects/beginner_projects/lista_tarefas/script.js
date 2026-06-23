// ===== To-Do List Application =====

class TodoApp {
    constructor() {
        // DOM Elements
        this.taskInput = document.getElementById('task-input');
        this.prioritySelect = document.getElementById('task-priority');
        this.addTaskForm = document.getElementById('add-task-form');
        this.taskList = document.getElementById('task-list');
        this.emptyState = document.getElementById('empty-state');
        this.bulkActions = document.getElementById('bulk-actions');

        // Date elements
        this.currentWeekday = document.getElementById('current-weekday');
        this.currentDateEl = document.getElementById('current-date');
        this.prevDayBtn = document.getElementById('prev-day');
        this.nextDayBtn = document.getElementById('next-day');
        this.todayBtn = document.getElementById('today-btn');

        // Calendar elements
        this.calendarMonth = document.getElementById('calendar-month');
        this.calendarDays = document.getElementById('calendar-days');
        this.prevMonthBtn = document.getElementById('prev-month');
        this.nextMonthBtn = document.getElementById('next-month');

        // Stats elements
        this.statTotal = document.getElementById('stat-total');
        this.statCompleted = document.getElementById('stat-completed');
        this.statPending = document.getElementById('stat-pending');
        this.statRate = document.getElementById('stat-rate');

        // Sidebar elements
        this.sidebar = document.getElementById('sidebar');
        this.openSidebarBtn = document.getElementById('open-sidebar');
        this.closeSidebarBtn = document.getElementById('close-sidebar');

        // Filter buttons
        this.filterBtns = document.querySelectorAll('.filter-btn');

        // Bulk action buttons
        this.completeAllBtn = document.getElementById('complete-all');
        this.deleteCompletedBtn = document.getElementById('delete-completed');

        // Edit modal elements
        this.editModal = document.getElementById('edit-modal');
        this.editForm = document.getElementById('edit-form');
        this.editTaskId = document.getElementById('edit-task-id');
        this.editTaskText = document.getElementById('edit-task-text');
        this.editTaskPriority = document.getElementById('edit-task-priority');
        this.cancelEditBtn = document.getElementById('cancel-edit');
        this.modalCloseBtn = document.getElementById('modal-close');
        this.modalOverlay = document.getElementById('modal-overlay');

        // Delete modal elements
        this.deleteModal = document.getElementById('delete-modal');
        this.confirmDeleteBtn = document.getElementById('confirm-delete');
        this.cancelDeleteBtn = document.getElementById('cancel-delete');
        this.deleteModalOverlay = document.getElementById('delete-modal-overlay');

        // Toast
        this.toast = document.getElementById('toast');
        this.toastIcon = document.getElementById('toast-icon');
        this.toastMessage = document.getElementById('toast-message');

        // State
        this.tasks = {};
        this.selectedDate = new Date();
        this.currentMonth = new Date();
        this.currentFilter = 'all';
        this.taskToDelete = null;

        // Initialize
        this.loadTasks();
        this.init();
    }

    init() {
        // Form submission
        this.addTaskForm.addEventListener('submit', (e) => this.handleAddTask(e));

        // Date navigation
        this.prevDayBtn.addEventListener('click', () => this.changeDay(-1));
        this.nextDayBtn.addEventListener('click', () => this.changeDay(1));
        this.todayBtn.addEventListener('click', () => this.goToToday());

        // Calendar navigation
        this.prevMonthBtn.addEventListener('click', () => this.changeMonth(-1));
        this.nextMonthBtn.addEventListener('click', () => this.changeMonth(1));

        // Sidebar
        this.openSidebarBtn.addEventListener('click', () => this.toggleSidebar(true));
        this.closeSidebarBtn.addEventListener('click', () => this.toggleSidebar(false));

        // Filters
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => this.setFilter(btn.dataset.filter));
        });

        // Bulk actions
        this.completeAllBtn.addEventListener('click', () => this.completeAllTasks());
        this.deleteCompletedBtn.addEventListener('click', () => this.deleteCompletedTasks());

        // Edit modal
        this.editForm.addEventListener('submit', (e) => this.handleEditSubmit(e));
        this.cancelEditBtn.addEventListener('click', () => this.closeEditModal());
        this.modalCloseBtn.addEventListener('click', () => this.closeEditModal());
        this.modalOverlay.addEventListener('click', () => this.closeEditModal());

        // Delete modal
        this.confirmDeleteBtn.addEventListener('click', () => this.confirmDelete());
        this.cancelDeleteBtn.addEventListener('click', () => this.closeDeleteModal());
        this.deleteModalOverlay.addEventListener('click', () => this.closeDeleteModal());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Render
        this.updateDateDisplay();
        this.renderCalendar();
        this.renderTasks();
        this.updateStats();
    }

    // ===== Date Management =====

    getDateKey(date) {
        return date.toISOString().split('T')[0];
    }

    updateDateDisplay() {
        const weekdays = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
        const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

        this.currentWeekday.textContent = weekdays[this.selectedDate.getDay()];
        this.currentDateEl.textContent = `${this.selectedDate.getDate()} de ${months[this.selectedDate.getMonth()]} de ${this.selectedDate.getFullYear()}`;

        // Update today button visibility
        const today = new Date();
        if (this.getDateKey(this.selectedDate) === this.getDateKey(today)) {
            this.todayBtn.style.opacity = '0.5';
            this.todayBtn.style.pointerEvents = 'none';
        } else {
            this.todayBtn.style.opacity = '1';
            this.todayBtn.style.pointerEvents = 'auto';
        }
    }

    changeDay(delta) {
        this.selectedDate.setDate(this.selectedDate.getDate() + delta);
        this.updateDateDisplay();
        this.renderCalendar();
        this.renderTasks();
        this.updateStats();
    }

    goToToday() {
        this.selectedDate = new Date();
        this.currentMonth = new Date();
        this.updateDateDisplay();
        this.renderCalendar();
        this.renderTasks();
        this.updateStats();
    }

    // ===== Calendar =====

    changeMonth(delta) {
        this.currentMonth.setMonth(this.currentMonth.getMonth() + delta);
        this.renderCalendar();
    }

    renderCalendar() {
        const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

        this.calendarMonth.textContent = `${months[this.currentMonth.getMonth()]} ${this.currentMonth.getFullYear()}`;

        const firstDay = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth(), 1);
        const lastDay = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 0);
        const startDayOfWeek = firstDay.getDay();

        const today = new Date();
        const todayKey = this.getDateKey(today);
        const selectedKey = this.getDateKey(this.selectedDate);

        let html = '';

        // Previous month days
        const prevMonthLastDay = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth(), 0).getDate();
        for (let i = startDayOfWeek - 1; i >= 0; i--) {
            const day = prevMonthLastDay - i;
            const date = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() - 1, day);
            const dateKey = this.getDateKey(date);
            const hasTasks = this.tasks[dateKey] && this.tasks[dateKey].length > 0;
            html += `<button class="calendar-day other-month ${hasTasks ? 'has-tasks' : ''}" data-date="${dateKey}">${day}</button>`;
        }

        // Current month days
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const date = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth(), day);
            const dateKey = this.getDateKey(date);
            const isToday = dateKey === todayKey;
            const isSelected = dateKey === selectedKey;
            const hasTasks = this.tasks[dateKey] && this.tasks[dateKey].length > 0;

            let classes = 'calendar-day';
            if (isToday) classes += ' today';
            if (isSelected) classes += ' selected';
            if (hasTasks) classes += ' has-tasks';

            html += `<button class="${classes}" data-date="${dateKey}">${day}</button>`;
        }

        // Next month days
        const remainingDays = 42 - (startDayOfWeek + lastDay.getDate());
        for (let day = 1; day <= remainingDays; day++) {
            const date = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, day);
            const dateKey = this.getDateKey(date);
            const hasTasks = this.tasks[dateKey] && this.tasks[dateKey].length > 0;
            html += `<button class="calendar-day other-month ${hasTasks ? 'has-tasks' : ''}" data-date="${dateKey}">${day}</button>`;
        }

        this.calendarDays.innerHTML = html;

        // Add click events
        this.calendarDays.querySelectorAll('.calendar-day').forEach(dayBtn => {
            dayBtn.addEventListener('click', () => {
                this.selectedDate = new Date(dayBtn.dataset.date + 'T12:00:00');
                this.updateDateDisplay();
                this.renderCalendar();
                this.renderTasks();
                this.updateStats();
            });
        });
    }

    // ===== Tasks =====

    handleAddTask(e) {
        e.preventDefault();

        const text = this.taskInput.value.trim();
        if (!text) return;

        const task = {
            id: Date.now().toString(),
            text,
            priority: this.prioritySelect.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        const dateKey = this.getDateKey(this.selectedDate);

        if (!this.tasks[dateKey]) {
            this.tasks[dateKey] = [];
        }

        this.tasks[dateKey].unshift(task);
        this.saveTasks();

        this.taskInput.value = '';
        this.prioritySelect.value = 'medium';

        this.renderTasks();
        this.renderCalendar();
        this.updateStats();

        this.showToast('✓', 'Tarefa adicionada!');
    }

    toggleTask(taskId) {
        const dateKey = this.getDateKey(this.selectedDate);
        const task = this.tasks[dateKey]?.find(t => t.id === taskId);

        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }

    openEditModal(taskId) {
        const dateKey = this.getDateKey(this.selectedDate);
        const task = this.tasks[dateKey]?.find(t => t.id === taskId);

        if (task) {
            this.editTaskId.value = taskId;
            this.editTaskText.value = task.text;
            this.editTaskPriority.value = task.priority;
            this.editModal.classList.remove('hidden');
            this.editTaskText.focus();
        }
    }

    closeEditModal() {
        this.editModal.classList.add('hidden');
    }

    handleEditSubmit(e) {
        e.preventDefault();

        const taskId = this.editTaskId.value;
        const newText = this.editTaskText.value.trim();
        const newPriority = this.editTaskPriority.value;

        if (!newText) return;

        const dateKey = this.getDateKey(this.selectedDate);
        const task = this.tasks[dateKey]?.find(t => t.id === taskId);

        if (task) {
            task.text = newText;
            task.priority = newPriority;
            this.saveTasks();
            this.renderTasks();
            this.closeEditModal();
            this.showToast('✓', 'Tarefa atualizada!');
        }
    }

    openDeleteModal(taskId) {
        this.taskToDelete = taskId;
        this.deleteModal.classList.remove('hidden');
    }

    closeDeleteModal() {
        this.deleteModal.classList.add('hidden');
        this.taskToDelete = null;
    }

    confirmDelete() {
        if (this.taskToDelete) {
            this.deleteTask(this.taskToDelete);
            this.closeDeleteModal();
        }
    }

    deleteTask(taskId) {
        const dateKey = this.getDateKey(this.selectedDate);

        if (this.tasks[dateKey]) {
            this.tasks[dateKey] = this.tasks[dateKey].filter(t => t.id !== taskId);

            if (this.tasks[dateKey].length === 0) {
                delete this.tasks[dateKey];
            }

            this.saveTasks();
            this.renderTasks();
            this.renderCalendar();
            this.updateStats();
            this.showToast('🗑️', 'Tarefa excluída!');
        }
    }

    completeAllTasks() {
        const dateKey = this.getDateKey(this.selectedDate);

        if (this.tasks[dateKey]) {
            this.tasks[dateKey].forEach(task => task.completed = true);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.showToast('✓', 'Todas as tarefas concluídas!');
        }
    }

    deleteCompletedTasks() {
        const dateKey = this.getDateKey(this.selectedDate);

        if (this.tasks[dateKey]) {
            const completedCount = this.tasks[dateKey].filter(t => t.completed).length;
            this.tasks[dateKey] = this.tasks[dateKey].filter(t => !t.completed);

            if (this.tasks[dateKey].length === 0) {
                delete this.tasks[dateKey];
            }

            this.saveTasks();
            this.renderTasks();
            this.renderCalendar();
            this.updateStats();
            this.showToast('🗑️', `${completedCount} tarefa(s) removida(s)!`);
        }
    }

    // ===== Rendering =====

    renderTasks() {
        const dateKey = this.getDateKey(this.selectedDate);
        let tasks = this.tasks[dateKey] || [];

        // Apply filter
        if (this.currentFilter === 'pending') {
            tasks = tasks.filter(t => !t.completed);
        } else if (this.currentFilter === 'completed') {
            tasks = tasks.filter(t => t.completed);
        }

        // Sort: incomplete first, then by priority
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        tasks.sort((a, b) => {
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        });

        if (tasks.length === 0) {
            this.taskList.innerHTML = '';
            this.emptyState.classList.remove('hidden');
            this.bulkActions.classList.add('hidden');
            return;
        }

        this.emptyState.classList.add('hidden');
        this.bulkActions.classList.remove('hidden');

        const priorityLabels = {
            low: 'Baixa',
            medium: 'Média',
            high: 'Alta'
        };

        this.taskList.innerHTML = tasks.map(task => {
            const time = new Date(task.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

            return `
                <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                    <label class="task-checkbox">
                        <input type="checkbox" ${task.completed ? 'checked' : ''} data-action="toggle" data-id="${task.id}">
                        <span class="checkmark"></span>
                    </label>
                    <div class="task-content">
                        <span class="task-text">${this.escapeHtml(task.text)}</span>
                        <div class="task-meta">
                            <span class="task-priority ${task.priority}">${priorityLabels[task.priority]}</span>
                            <span class="task-time">${time}</span>
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="task-action edit" data-action="edit" data-id="${task.id}" aria-label="Editar">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                        </button>
                        <button class="task-action delete" data-action="delete" data-id="${task.id}" aria-label="Excluir">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        // Add event listeners
        this.taskList.querySelectorAll('[data-action]').forEach(el => {
            el.addEventListener('click', (e) => {
                const action = el.dataset.action;
                const id = el.dataset.id;

                if (action === 'toggle') {
                    this.toggleTask(id);
                } else if (action === 'edit') {
                    this.openEditModal(id);
                } else if (action === 'delete') {
                    this.openDeleteModal(id);
                }
            });
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ===== Filters =====

    setFilter(filter) {
        this.currentFilter = filter;

        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });

        this.renderTasks();
    }

    // ===== Stats =====

    updateStats() {
        const dateKey = this.getDateKey(this.selectedDate);
        const tasks = this.tasks[dateKey] || [];

        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const pending = total - completed;
        const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

        this.statTotal.textContent = total;
        this.statCompleted.textContent = completed;
        this.statPending.textContent = pending;
        this.statRate.textContent = `${rate}%`;
    }

    // ===== Sidebar =====

    toggleSidebar(show) {
        if (show) {
            this.sidebar.classList.add('active');
        } else {
            this.sidebar.classList.remove('active');
        }
    }

    // ===== Storage =====

    saveTasks() {
        try {
            localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
        } catch (e) {
            console.warn('Could not save tasks to localStorage');
        }
    }

    loadTasks() {
        try {
            const saved = localStorage.getItem('todoTasks');
            if (saved) {
                this.tasks = JSON.parse(saved);
            }
        } catch (e) {
            console.warn('Could not load tasks from localStorage');
        }
    }

    // ===== Toast =====

    showToast(icon, message) {
        this.toastIcon.textContent = icon;
        this.toastMessage.textContent = message;
        this.toast.classList.add('show');

        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 2500);
    }

    // ===== Keyboard =====

    handleKeyboard(e) {
        // ESC to close modals
        if (e.key === 'Escape') {
            this.closeEditModal();
            this.closeDeleteModal();
            this.toggleSidebar(false);
        }

        // Ctrl/Cmd + Enter to add task
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            if (document.activeElement === this.taskInput && this.taskInput.value.trim()) {
                this.addTaskForm.dispatchEvent(new Event('submit'));
            }
        }
    }
}

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
    console.log('📝 Todo App initialized!');
});
