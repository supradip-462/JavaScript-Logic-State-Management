/**
 * TaskPulse Ultra v3.0 - Premium State Management & Task Hub
 * Live Clock, SVG Circular Gauge Analytics, File Attachments (JPG, PDF, Word, Excel, TXT),
 * Image Lightbox Preview, LocalStorage Sync & Event Delegation.
 */

(() => {
  'use strict';

  // ==========================================
  // 1. Audio Synthesizer (Web Audio API)
  // ==========================================
  class SoundEffects {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
    }

    playClick() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(480, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(900, this.ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.05);
      } catch (e) { }
    }

    playComplete() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
      } catch (e) { }
    }

    playDelete() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.1);
      } catch (e) { }
    }
  }

  const soundFX = new SoundEffects();

  // ==========================================
  // 2. File Utilities
  // ==========================================
  const FileUtils = {
    getFileTypeInfo(fileName) {
      const ext = fileName.split('.').pop().toLowerCase();
      if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) {
        return { icon: 'fa-file-image', class: 'file-image', label: 'Image', isImage: true };
      } else if (ext === 'pdf') {
        return { icon: 'fa-file-pdf', class: 'file-pdf', label: 'PDF', isImage: false };
      } else if (['doc', 'docx'].includes(ext)) {
        return { icon: 'fa-file-word', class: 'file-word', label: 'Word', isImage: false };
      } else if (['xls', 'xlsx'].includes(ext)) {
        return { icon: 'fa-file-excel', class: 'file-excel', label: 'Excel', isImage: false };
      } else if (ext === 'txt') {
        return { icon: 'fa-file-lines', class: 'file-txt', label: 'TXT', isImage: false };
      }
      return { icon: 'fa-file', class: 'file-txt', label: ext.toUpperCase(), isImage: false };
    },

    formatBytes(bytes) {
      if (bytes === 0) return '0 B';
      const k = 1024;
      const sizes = ['B', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }
  };

  // ==========================================
  // 3. Storage & App State
  // ==========================================
  const STORAGE_KEY = 'taskpulse_ultra_tasks_v3';
  const SETTINGS_KEY = 'taskpulse_ultra_settings_v3';

  const SAMPLE_TASKS = [
    {
      id: 'task-1',
      title: 'Finalize Internship Web Development Project Architecture',
      category: 'Work',
      priority: 'High',
      dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      completed: false,
      createdAt: Date.now() - 3600000 * 3,
      subtasks: [
        { id: 'sub-1', title: 'Implement state-driven task list rendering', completed: true },
        { id: 'sub-2', title: 'Integrate multi-format file attachment uploads', completed: true },
        { id: 'sub-3', title: 'Polish glassmorphic visual UI styling', completed: false }
      ],
      attachments: [
        {
          id: 'file-sample-1',
          name: 'Project_Specification.pdf',
          size: 145000,
          type: 'application/pdf',
          dataUrl: 'data:text/plain;base64,U2FtcGxlIFBERiBDb250ZW50'
        },
        {
          id: 'file-sample-2',
          name: 'Data_Metrics.xlsx',
          size: 52000,
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          dataUrl: 'data:text/plain;base64,U2FtcGxlIEV4Y2VsIERhdGE='
        }
      ]
    },
    {
      id: 'task-2',
      title: 'Review JavaScript DOM Event Delegation Best Practices',
      category: 'Study',
      priority: 'Medium',
      dueDate: '',
      completed: true,
      createdAt: Date.now() - 3600000 * 18,
      subtasks: [],
      attachments: [
        {
          id: 'file-sample-3',
          name: 'DOM_Events_Summary.txt',
          size: 3072,
          type: 'text/plain',
          dataUrl: 'data:text/plain;base64,U2FtcGxlIFRYVCBOb3Rlcw=='
        }
      ]
    }
  ];

  class AppState {
    constructor() {
      this.tasks = [];
      this.statusFilter = 'all';
      this.categoryFilter = 'all';
      this.searchQuery = '';
      this.sortBy = 'created-desc';
      this.theme = 'dark';
      this.soundEnabled = true;
      this.lastDeletedTask = null;
      this.lastDeletedIndex = -1;
    }

    loadFromStorage() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          this.tasks = JSON.parse(saved);
        } else {
          this.tasks = SAMPLE_TASKS;
          this.saveTasksToStorage();
        }

        const settings = localStorage.getItem(SETTINGS_KEY);
        if (settings) {
          const parsed = JSON.parse(settings);
          this.theme = parsed.theme || 'dark';
          this.soundEnabled = parsed.soundEnabled ?? true;
        }
      } catch (e) {
        this.tasks = SAMPLE_TASKS;
      }
    }

    saveTasksToStorage() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.tasks));
      } catch (e) {
        console.error('LocalStorage error:', e);
      }
    }

    saveSettingsToStorage() {
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify({
          theme: this.theme,
          soundEnabled: this.soundEnabled
        }));
      } catch (e) { }
    }

    addTask(taskData) {
      const newTask = {
        id: 'task-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
        title: taskData.title.trim(),
        category: taskData.category || 'Personal',
        priority: taskData.priority || 'Medium',
        dueDate: taskData.dueDate || '',
        completed: false,
        createdAt: Date.now(),
        subtasks: taskData.subtasks || [],
        attachments: taskData.attachments || []
      };
      this.tasks.unshift(newTask);
      this.saveTasksToStorage();
      return newTask;
    }

    updateTask(id, updatedFields) {
      const task = this.tasks.find(t => t.id === id);
      if (task) {
        Object.assign(task, updatedFields);
        this.saveTasksToStorage();
      }
      return task;
    }

    toggleTaskCompletion(id) {
      const task = this.tasks.find(t => t.id === id);
      if (task) {
        task.completed = !task.completed;
        this.saveTasksToStorage();
      }
      return task;
    }

    deleteTask(id) {
      const index = this.tasks.findIndex(t => t.id === id);
      if (index !== -1) {
        this.lastDeletedTask = this.tasks[index];
        this.lastDeletedIndex = index;
        this.tasks.splice(index, 1);
        this.saveTasksToStorage();
        return true;
      }
      return false;
    }

    undoDelete() {
      if (this.lastDeletedTask) {
        this.tasks.splice(this.lastDeletedIndex, 0, this.lastDeletedTask);
        const restored = this.lastDeletedTask;
        this.lastDeletedTask = null;
        this.lastDeletedIndex = -1;
        this.saveTasksToStorage();
        return restored;
      }
      return null;
    }

    toggleSubtask(taskId, subtaskId) {
      const task = this.tasks.find(t => t.id === taskId);
      if (task && task.subtasks) {
        const sub = task.subtasks.find(s => s.id === subtaskId);
        if (sub) {
          sub.completed = !sub.completed;
          this.saveTasksToStorage();
        }
      }
    }

    clearCompleted() {
      const countBefore = this.tasks.length;
      this.tasks = this.tasks.filter(t => !t.completed);
      this.saveTasksToStorage();
      return countBefore - this.tasks.length;
    }

    toggleAllTasks() {
      const allCompleted = this.tasks.every(t => t.completed);
      this.tasks.forEach(t => t.completed = !allCompleted);
      this.saveTasksToStorage();
      return !allCompleted;
    }

    getFilteredAndSortedTasks() {
      return this.tasks.filter(task => {
        if (this.statusFilter === 'active' && task.completed) return false;
        if (this.statusFilter === 'completed' && !task.completed) return false;

        if (this.categoryFilter !== 'all' && task.category.toLowerCase() !== this.categoryFilter.toLowerCase()) {
          return false;
        }

        if (this.searchQuery) {
          const q = this.searchQuery.toLowerCase();
          const matchTitle = task.title.toLowerCase().includes(q);
          const matchCategory = task.category.toLowerCase().includes(q);
          const matchFiles = task.attachments && task.attachments.some(a => a.name.toLowerCase().includes(q));
          if (!matchTitle && !matchCategory && !matchFiles) return false;
        }

        return true;
      }).sort((a, b) => {
        if (this.sortBy === 'created-desc') return b.createdAt - a.createdAt;
        if (this.sortBy === 'created-asc') return a.createdAt - b.createdAt;
        if (this.sortBy === 'alphabetical') return a.title.localeCompare(b.title);
        if (this.sortBy === 'priority-high') {
          const weights = { High: 3, Medium: 2, Low: 1 };
          return weights[b.priority] - weights[a.priority];
        }
        if (this.sortBy === 'due-date') {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        }
        return 0;
      });
    }

    getStats() {
      const total = this.tasks.length;
      const completed = this.tasks.filter(t => t.completed).length;
      const active = total - completed;
      let filesCount = 0;

      const categories = { all: total, Work: 0, Personal: 0, Study: 0, Shopping: 0, Health: 0 };

      this.tasks.forEach(t => {
        if (t.attachments) filesCount += t.attachments.length;
        if (categories[t.category] !== undefined) categories[t.category]++;
      });

      const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

      return { total, active, completed, filesCount, percent, categories };
    }
  }

  const state = new AppState();

  // ==========================================
  // 4. UI Engine
  // ==========================================
  class UIController {
    constructor() {
      // DOM Elements
      this.taskListEl = document.getElementById('taskList');
      this.emptyStateEl = document.getElementById('emptyState');
      this.taskForm = document.getElementById('taskForm');
      this.taskTitleInput = document.getElementById('taskTitleInput');
      this.taskCategorySelect = document.getElementById('taskCategorySelect');
      this.taskPrioritySelect = document.getElementById('taskPrioritySelect');
      this.taskDueDateInput = document.getElementById('taskDueDateInput');
      this.taskFileInput = document.getElementById('taskFileInput');
      this.taskInputCard = document.getElementById('taskInputCard');

      this.stagedFilesContainer = document.getElementById('stagedFilesContainer');
      this.stagedFilesList = document.getElementById('stagedFilesList');
      this.clearStagedFilesBtn = document.getElementById('clearStagedFilesBtn');
      this.stagedFiles = [];

      this.statusTabsContainer = document.getElementById('statusFilterTabs');
      this.categoryListContainer = document.getElementById('categoryList');
      this.searchInput = document.getElementById('searchInput');
      this.clearSearchBtn = document.getElementById('clearSearchBtn');
      this.sortSelect = document.getElementById('sortSelect');

      this.statTotal = document.getElementById('statTotal');
      this.statActive = document.getElementById('statActive');
      this.statCompleted = document.getElementById('statCompleted');
      this.statFilesCount = document.getElementById('statFilesCount');
      this.progressPercent = document.getElementById('progressPercent');
      this.ringProgressCircle = document.getElementById('ringProgressCircle');
      this.completedHeaderRatio = document.getElementById('completedHeaderRatio');

      this.liveClockTime = document.getElementById('liveClockTime');
      this.liveClockDate = document.getElementById('liveClockDate');
      this.greetingHeading = document.getElementById('greetingHeading');

      this.themeToggleBtn = document.getElementById('themeToggleBtn');
      this.soundToggleBtn = document.getElementById('soundToggleBtn');
      this.exportDataBtn = document.getElementById('exportDataBtn');
      this.importDataInput = document.getElementById('importDataInput');
      this.shortcutsBtn = document.getElementById('shortcutsBtn');

      this.editModal = document.getElementById('editModal');
      this.editTaskForm = document.getElementById('editTaskForm');
      this.editTaskId = document.getElementById('editTaskId');
      this.editTaskTitle = document.getElementById('editTaskTitle');
      this.editTaskCategory = document.getElementById('editTaskCategory');
      this.editTaskPriority = document.getElementById('editTaskPriority');
      this.editTaskDueDate = document.getElementById('editTaskDueDate');
      this.editSubtaskList = document.getElementById('editSubtaskList');
      this.newSubtaskInput = document.getElementById('newSubtaskInput');
      this.addSubtaskBtn = document.getElementById('addSubtaskBtn');
      this.editFileInput = document.getElementById('editFileInput');
      this.modalAttachmentsList = document.getElementById('modalAttachmentsList');

      this.lightboxModal = document.getElementById('lightboxModal');
      this.lightboxImage = document.getElementById('lightboxImage');
      this.lightboxCaption = document.getElementById('lightboxCaption');
      this.closeLightboxBtn = document.getElementById('closeLightboxBtn');

      this.shortcutsModal = document.getElementById('shortcutsModal');
      this.toastContainer = document.getElementById('toastContainer');
      this.completedCountBadge = document.getElementById('completedCountBadge');
      this.selectAllBtn = document.getElementById('selectAllBtn');
      this.clearCompletedBtn = document.getElementById('clearCompletedBtn');

      this.editingSubtasks = [];
      this.editingAttachments = [];
    }

    init() {
      state.loadFromStorage();
      this.applyTheme(state.theme);
      this.updateSoundButtonState();
      this.startLiveClock();
      this.bindEvents();
      this.render();
    }

    applyTheme(theme) {
      state.theme = theme;
      document.documentElement.setAttribute('data-theme', theme);
      const icon = this.themeToggleBtn.querySelector('i');
      if (theme === 'dark') {
        icon.className = 'fa-solid fa-sun';
        this.themeToggleBtn.title = 'Switch to Light Mode';
      } else {
        icon.className = 'fa-solid fa-moon';
        this.themeToggleBtn.title = 'Switch to Dark Mode';
      }
      state.saveSettingsToStorage();
    }

    updateSoundButtonState() {
      soundFX.enabled = state.soundEnabled;
      const icon = this.soundToggleBtn.querySelector('i');
      if (state.soundEnabled) {
        icon.className = 'fa-solid fa-volume-high';
        this.soundToggleBtn.title = 'Sound FX: ON';
      } else {
        icon.className = 'fa-solid fa-volume-xmark';
        this.soundToggleBtn.title = 'Sound FX: OFF';
      }
      state.saveSettingsToStorage();
    }

    startLiveClock() {
      const updateClock = () => {
        const now = new Date();
        if (this.liveClockTime) {
          this.liveClockTime.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        }
        if (this.liveClockDate) {
          this.liveClockDate.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        }

        const hour = now.getHours();
        let greeting = 'Good Evening, Creator!';
        if (hour < 12) greeting = 'Good Morning, Creator!';
        else if (hour < 18) greeting = 'Good Afternoon, Creator!';
        if (this.greetingHeading) this.greetingHeading.textContent = greeting;
      };

      updateClock();
      setInterval(updateClock, 1000);
    }

    render() {
      this.renderStats();
      this.renderCategoryBadges();
      this.renderTaskList();
    }

    renderStats() {
      const stats = state.getStats();
      this.statTotal.textContent = stats.total;
      this.statActive.textContent = stats.active;
      this.statCompleted.textContent = stats.completed;
      this.statFilesCount.textContent = stats.filesCount;
      this.progressPercent.textContent = `${stats.percent}%`;
      this.completedHeaderRatio.textContent = `${stats.completed} / ${stats.total}`;

      // SVG Circular Dashoffset Calculation (Circumference = 2 * PI * r = 2 * 3.14159 * 54 = 339.292)
      const circumference = 339.292;
      const offset = circumference - (stats.percent / 100) * circumference;
      if (this.ringProgressCircle) {
        this.ringProgressCircle.style.strokeDashoffset = offset;
      }

      this.completedCountBadge.textContent = stats.completed;
    }

    renderCategoryBadges() {
      const stats = state.getStats();
      const categories = stats.categories;

      document.getElementById('catCountAll').textContent = categories.all;
      document.getElementById('catCountWork').textContent = categories.Work || 0;
      document.getElementById('catCountPersonal').textContent = categories.Personal || 0;
      document.getElementById('catCountStudy').textContent = categories.Study || 0;
      document.getElementById('catCountShopping').textContent = categories.Shopping || 0;
      document.getElementById('catCountHealth').textContent = categories.Health || 0;
    }

    renderTaskList() {
      const tasks = state.getFilteredAndSortedTasks();
      this.taskListEl.innerHTML = '';

      if (tasks.length === 0) {
        this.emptyStateEl.classList.remove('hidden');
        return;
      }

      this.emptyStateEl.classList.add('hidden');
      const fragment = document.createDocumentFragment();

      tasks.forEach(task => {
        const li = this.createTaskNode(task);
        fragment.appendChild(li);
      });

      this.taskListEl.appendChild(fragment);
    }

    createTaskNode(task) {
      const li = document.createElement('li');
      li.className = `task-item ${task.completed ? 'completed' : ''}`;
      li.dataset.id = task.id;

      const priorityClass = `badge-priority-${task.priority.toLowerCase()}`;

      let dateBadge = '';
      if (task.dueDate) {
        const due = new Date(task.dueDate + 'T23:59:59');
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const isOverdue = due < today && !task.completed;
        const formattedDate = new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        dateBadge = `
          <span class="due-date-badge ${isOverdue ? 'overdue' : ''}">
            <i class="fa-regular fa-calendar-days"></i> ${formattedDate} ${isOverdue ? '(Overdue)' : ''}
          </span>
        `;
      }

      let subtasksHTML = '';
      if (task.subtasks && task.subtasks.length > 0) {
        const completedSubCount = task.subtasks.filter(s => s.completed).length;
        const subListHTML = task.subtasks.map(s => `
          <div class="subtask-item ${s.completed ? 'completed' : ''}" data-subid="${s.id}">
            <div class="subtask-checkbox" data-action="toggle-subtask">
              ${s.completed ? '<i class="fa-solid fa-check"></i>' : ''}
            </div>
            <span>${this.escapeHTML(s.title)}</span>
          </div>
        `).join('');

        subtasksHTML = `
          <div class="subtasks-container">
            <div style="font-size:11px; color:var(--text-secondary); margin-bottom:4px; font-weight:700;">
              Checklist (${completedSubCount}/${task.subtasks.length})
            </div>
            ${subListHTML}
          </div>
        `;
      }

      let attachmentsHTML = '';
      if (task.attachments && task.attachments.length > 0) {
        const tags = task.attachments.map(att => {
          const info = FileUtils.getFileTypeInfo(att.name);
          return `
            <a class="attachment-tag ${info.class}" data-action="file-click" data-attid="${att.id}" title="${this.escapeHTML(att.name)} (${FileUtils.formatBytes(att.size)})">
              <i class="fa-solid ${info.icon}"></i>
              <span>${this.escapeHTML(att.name)}</span>
            </a>
          `;
        }).join('');

        attachmentsHTML = `<div class="attachments-wrapper">${tags}</div>`;
      }

      li.innerHTML = `
        <div class="task-main">
          <div class="custom-checkbox" data-action="toggle" title="Toggle task status">
            <i class="fa-solid fa-check"></i>
          </div>

          <div class="task-content-wrapper">
            <div class="task-text">${this.escapeHTML(task.title)}</div>
            <div class="task-meta">
              <span class="badge ${priorityClass}">${task.priority} Priority</span>
              <span class="badge badge-category">${this.escapeHTML(task.category)}</span>
              ${dateBadge}
            </div>
            ${attachmentsHTML}
            ${subtasksHTML}
          </div>

          <div class="task-actions">
            <button class="action-btn edit-btn" data-action="edit" title="Edit Task & Files" aria-label="Edit Task">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button class="action-btn delete-btn" data-action="delete" title="Delete Task" aria-label="Delete Task">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      `;

      return li;
    }

    escapeHTML(str) {
      if (!str) return '';
      return str.replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag));
    }

    // File Staging
    handleFileSelect(files, targetArray, onRenderCallback) {
      Array.from(files).forEach(file => {
        if (file.size > 3 * 1024 * 1024) {
          this.showToast(`File "${file.name}" exceeds 3MB limit`, 'danger');
          return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          targetArray.push({
            id: 'file-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
            name: file.name,
            size: file.size,
            type: file.type,
            dataUrl: e.target.result
          });
          onRenderCallback();
        };
        reader.readAsDataURL(file);
      });
    }

    renderStagedFiles() {
      if (this.stagedFiles.length === 0) {
        this.stagedFilesContainer.classList.add('hidden');
        return;
      }
      this.stagedFilesContainer.classList.remove('hidden');
      this.stagedFilesList.innerHTML = '';

      this.stagedFiles.forEach((file, index) => {
        const info = FileUtils.getFileTypeInfo(file.name);
        const chip = document.createElement('div');
        chip.className = 'staged-file-chip';
        chip.innerHTML = `
          <i class="fa-solid ${info.icon}"></i>
          <span>${this.escapeHTML(file.name)}</span>
          <button type="button" class="remove-staged-btn" data-index="${index}">
            <i class="fa-solid fa-xmark"></i>
          </button>
        `;
        chip.querySelector('.remove-staged-btn').addEventListener('click', () => {
          this.stagedFiles.splice(index, 1);
          this.renderStagedFiles();
        });
        this.stagedFilesList.appendChild(chip);
      });
    }

    openAttachment(att) {
      const info = FileUtils.getFileTypeInfo(att.name);
      if (info.isImage) {
        this.lightboxImage.src = att.dataUrl;
        this.lightboxCaption.textContent = `${att.name} (${FileUtils.formatBytes(att.size)})`;
        this.lightboxModal.classList.remove('hidden');
      } else {
        const link = document.createElement('a');
        link.href = att.dataUrl;
        link.download = att.name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        this.showToast(`Downloading file: ${att.name}`, 'info');
      }
    }

    // Delegated Events
    bindEvents() {
      // 1) Task List Event Delegation
      this.taskListEl.addEventListener('click', (e) => {
        const target = e.target;
        const taskItem = target.closest('.task-item');
        if (!taskItem) return;

        const taskId = taskItem.dataset.id;
        const actionEl = target.closest('[data-action]');
        if (!actionEl) return;

        const action = actionEl.dataset.action;

        if (action === 'toggle') {
          const task = state.toggleTaskCompletion(taskId);
          if (task.completed) soundFX.playComplete();
          else soundFX.playClick();
          this.render();
        } else if (action === 'delete') {
          soundFX.playDelete();
          taskItem.style.transform = 'translateX(60px)';
          taskItem.style.opacity = '0';
          setTimeout(() => {
            state.deleteTask(taskId);
            this.render();
            this.showToast('Task deleted', 'info', true);
          }, 200);
        } else if (action === 'edit') {
          soundFX.playClick();
          this.openEditModal(taskId);
        } else if (action === 'toggle-subtask') {
          const subItem = target.closest('.subtask-item');
          if (subItem) {
            state.toggleSubtask(taskId, subItem.dataset.subid);
            soundFX.playClick();
            this.render();
          }
        } else if (action === 'file-click') {
          const attId = actionEl.dataset.attid;
          const task = state.tasks.find(t => t.id === taskId);
          if (task && task.attachments) {
            const att = task.attachments.find(a => a.id === attId);
            if (att) this.openAttachment(att);
          }
        }
      });

      // 2) Task Form Submit
      this.taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = this.taskTitleInput.value.trim();
        if (!title) return;

        state.addTask({
          title: title,
          category: this.taskCategorySelect.value,
          priority: this.taskPrioritySelect.value,
          dueDate: this.taskDueDateInput.value,
          attachments: [...this.stagedFiles]
        });

        soundFX.playClick();
        this.taskTitleInput.value = '';
        this.taskDueDateInput.value = '';
        this.stagedFiles = [];
        this.renderStagedFiles();
        this.render();
        this.showToast('Task & attachments created!', 'success');
      });

      this.taskFileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
          this.handleFileSelect(e.target.files, this.stagedFiles, () => this.renderStagedFiles());
        }
      });

      this.clearStagedFilesBtn.addEventListener('click', () => {
        this.stagedFiles = [];
        this.renderStagedFiles();
      });

      // Drag and Drop Zone
      ['dragenter', 'dragover'].forEach(name => {
        this.taskInputCard.addEventListener(name, (e) => {
          e.preventDefault();
          this.taskInputCard.classList.add('drag-over');
        });
      });
      ['dragleave', 'drop'].forEach(name => {
        this.taskInputCard.addEventListener(name, (e) => {
          e.preventDefault();
          this.taskInputCard.classList.remove('drag-over');
        });
      });
      this.taskInputCard.addEventListener('drop', (e) => {
        if (e.dataTransfer.files.length > 0) {
          this.handleFileSelect(e.dataTransfer.files, this.stagedFiles, () => this.renderStagedFiles());
        }
      });

      // Status Filter Tabs
      this.statusTabsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.tab-btn');
        if (!btn) return;
        soundFX.playClick();
        this.statusTabsContainer.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.statusFilter = btn.dataset.filter;
        this.render();
      });

      // Category Sidebar
      this.categoryListContainer.addEventListener('click', (e) => {
        const item = e.target.closest('.category-item');
        if (!item) return;
        soundFX.playClick();
        this.categoryListContainer.querySelectorAll('.category-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        state.categoryFilter = item.dataset.category;
        this.render();
      });

      // Search & Sort
      this.searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value.trim();
        if (state.searchQuery) this.clearSearchBtn.classList.remove('hidden');
        else this.clearSearchBtn.classList.add('hidden');
        this.render();
      });

      this.clearSearchBtn.addEventListener('click', () => {
        this.searchInput.value = '';
        state.searchQuery = '';
        this.clearSearchBtn.classList.add('hidden');
        this.render();
      });

      this.sortSelect.addEventListener('change', (e) => {
        state.sortBy = e.target.value;
        soundFX.playClick();
        this.render();
      });

      // Bulk Actions
      this.selectAllBtn.addEventListener('click', () => {
        const newState = state.toggleAllTasks();
        soundFX.playClick();
        this.render();
        this.showToast(newState ? 'All tasks completed' : 'All tasks marked pending', 'info');
      });

      this.clearCompletedBtn.addEventListener('click', () => {
        const cleared = state.clearCompleted();
        if (cleared > 0) {
          soundFX.playDelete();
          this.render();
          this.showToast(`Cleared ${cleared} completed task(s)`, 'info');
        }
      });

      // Header Controls
      this.themeToggleBtn.addEventListener('click', () => {
        this.applyTheme(state.theme === 'dark' ? 'light' : 'dark');
        soundFX.playClick();
      });

      this.soundToggleBtn.addEventListener('click', () => {
        state.soundEnabled = !state.soundEnabled;
        this.updateSoundButtonState();
        if (state.soundEnabled) soundFX.playClick();
      });

      this.exportDataBtn.addEventListener('click', () => {
        soundFX.playClick();
        this.exportJSON();
      });

      this.importDataInput.addEventListener('change', (e) => this.importJSON(e));

      this.shortcutsBtn.addEventListener('click', () => {
        soundFX.playClick();
        this.shortcutsModal.classList.remove('hidden');
      });

      document.getElementById('closeShortcutsModalBtn').addEventListener('click', () => {
        this.shortcutsModal.classList.add('hidden');
      });

      this.closeLightboxBtn.addEventListener('click', () => this.lightboxModal.classList.add('hidden'));
      this.lightboxModal.addEventListener('click', (e) => {
        if (e.target === this.lightboxModal) this.lightboxModal.classList.add('hidden');
      });

      document.getElementById('closeEditModalBtn').addEventListener('click', () => this.closeEditModal());
      document.getElementById('cancelEditBtn').addEventListener('click', () => this.closeEditModal());

      this.addSubtaskBtn.addEventListener('click', () => this.handleAddSubtaskInModal());
      this.newSubtaskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.handleAddSubtaskInModal();
        }
      });

      this.editFileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
          this.handleFileSelect(e.target.files, this.editingAttachments, () => this.renderModalAttachments());
        }
      });

      this.editTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = this.editTaskId.value;
        const title = this.editTaskTitle.value.trim();
        if (!title) return;

        state.updateTask(id, {
          title: title,
          category: this.editTaskCategory.value,
          priority: this.editTaskPriority.value,
          dueDate: this.editTaskDueDate.value,
          subtasks: this.editingSubtasks,
          attachments: this.editingAttachments
        });

        soundFX.playClick();
        this.closeEditModal();
        this.render();
        this.showToast('Task updated successfully', 'success');
      });

      // Global Shortcuts
      document.addEventListener('keydown', (e) => {
        const isEditing = ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName);
        if (e.key === 'Escape') {
          this.editModal.classList.add('hidden');
          this.shortcutsModal.classList.add('hidden');
          this.lightboxModal.classList.add('hidden');
        } else if (!isEditing) {
          if (e.key === 'n' || e.key === 'N') {
            e.preventDefault();
            this.taskTitleInput.focus();
          } else if (e.key === '/') {
            e.preventDefault();
            this.searchInput.focus();
          } else if (e.altKey && (e.key === 'c' || e.key === 'C')) {
            e.preventDefault();
            state.clearCompleted();
            this.render();
          }
        }
      });
    }

    openEditModal(taskId) {
      const task = state.tasks.find(t => t.id === taskId);
      if (!task) return;

      this.editTaskId.value = task.id;
      this.editTaskTitle.value = task.title;
      this.editTaskCategory.value = task.category;
      this.editTaskPriority.value = task.priority;
      this.editTaskDueDate.value = task.dueDate || '';

      this.editingSubtasks = JSON.parse(JSON.stringify(task.subtasks || []));
      this.editingAttachments = JSON.parse(JSON.stringify(task.attachments || []));

      this.renderModalSubtasks();
      this.renderModalAttachments();

      this.editModal.classList.remove('hidden');
      this.editTaskTitle.focus();
    }

    closeEditModal() {
      this.editModal.classList.add('hidden');
      this.editingSubtasks = [];
      this.editingAttachments = [];
    }

    handleAddSubtaskInModal() {
      const title = this.newSubtaskInput.value.trim();
      if (!title) return;
      this.editingSubtasks.push({ id: 'sub-' + Date.now(), title: title, completed: false });
      this.newSubtaskInput.value = '';
      this.renderModalSubtasks();
    }

    renderModalSubtasks() {
      this.editSubtaskList.innerHTML = '';
      this.editingSubtasks.forEach((sub, index) => {
        const li = document.createElement('li');
        li.className = 'modal-subtask-item';
        li.innerHTML = `
          <span>${this.escapeHTML(sub.title)}</span>
          <button type="button" class="action-btn delete-btn" style="width:24px; height:24px;">
            <i class="fa-solid fa-trash" style="font-size:11px;"></i>
          </button>
        `;
        li.querySelector('button').addEventListener('click', () => {
          this.editingSubtasks.splice(index, 1);
          this.renderModalSubtasks();
        });
        this.editSubtaskList.appendChild(li);
      });
    }

    renderModalAttachments() {
      this.modalAttachmentsList.innerHTML = '';
      this.editingAttachments.forEach((att, index) => {
        const info = FileUtils.getFileTypeInfo(att.name);
        const item = document.createElement('div');
        item.className = 'modal-attachment-item';
        item.innerHTML = `
          <div style="display:flex; align-items:center; gap:8px;">
            <i class="fa-solid ${info.icon}"></i>
            <span>${this.escapeHTML(att.name)}</span>
          </div>
          <button type="button" class="action-btn delete-btn" style="width:24px; height:24px;">
            <i class="fa-solid fa-trash" style="font-size:11px;"></i>
          </button>
        `;
        item.querySelector('button').addEventListener('click', () => {
          this.editingAttachments.splice(index, 1);
          this.renderModalAttachments();
        });
        this.modalAttachmentsList.appendChild(item);
      });
    }

    exportJSON() {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.tasks, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `TaskPulse_Ultra_Backup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      this.showToast('Tasks & File attachments backup exported!', 'success');
    }

    importJSON(event) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target.result);
          if (Array.isArray(imported)) {
            state.tasks = imported;
            state.saveTasksToStorage();
            this.render();
            this.showToast('Backup restored successfully!', 'success');
          } else throw new Error();
        } catch (err) {
          this.showToast('Invalid JSON file format', 'danger');
        }
      };
      if (event.target.files[0]) reader.readAsText(event.target.files[0]);
    }

    showToast(message, type = 'info', allowUndo = false) {
      const toast = document.createElement('div');
      toast.className = `toast ${type}`;
      const undoHTML = allowUndo ? `<button class="toast-undo-btn" id="toastUndoBtn">Undo</button>` : '';

      toast.innerHTML = `
        <i class="fa-solid ${type === 'success' ? 'fa-circle-check text-success' : type === 'danger' ? 'fa-circle-exclamation text-danger' : 'fa-circle-info text-accent'}"></i>
        <span class="toast-message">${message}</span>
        ${undoHTML}
      `;

      this.toastContainer.appendChild(toast);

      if (allowUndo) {
        const undoBtn = toast.querySelector('#toastUndoBtn');
        if (undoBtn) {
          undoBtn.addEventListener('click', () => {
            const restored = state.undoDelete();
            if (restored) {
              soundFX.playClick();
              this.render();
              this.showToast('Task restored', 'success');
            }
            toast.remove();
          });
        }
      }

      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(50px)';
        setTimeout(() => toast.remove(), 300);
      }, 4000);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const app = new UIController();
    app.init();
  });
})();
