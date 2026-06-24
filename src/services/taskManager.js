/**
 * Task Manager service - manages a list of tasks with priorities
 */

class TaskManager {
  constructor() {
    this.tasks = [];
    this.nextId = 1;
  }

  addTask(title, priority = 'medium', dueDate = null) {
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      throw new Error('Task title is required');
    }

    const validPriorities = ['low', 'medium', 'high', 'critical'];
    if (!validPriorities.includes(priority)) {
      throw new Error(`Invalid priority. Must be one of: ${validPriorities.join(', ')}`);
    }

    if (dueDate && isNaN(new Date(dueDate).getTime())) {
      throw new Error('Invalid due date');
    }

    const task = {
      id: this.nextId++,
      title: title.trim(),
      priority,
      dueDate: dueDate ? new Date(dueDate) : null,
      completed: false,
      createdAt: new Date(),
      completedAt: null,
    };

    this.tasks.push(task);
    return task;
  }

  completeTask(id) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      throw new Error(`Task with id ${id} not found`);
    }
    if (task.completed) {
      throw new Error(`Task with id ${id} is already completed`);
    }
    task.completed = true;
    task.completedAt = new Date();
    return task;
  }

  removeTask(id) {
    const index = this.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new Error(`Task with id ${id} not found`);
    }
    return this.tasks.splice(index, 1)[0];
  }

  getTask(id) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      throw new Error(`Task with id ${id} not found`);
    }
    return task;
  }

  getAllTasks() {
    return [...this.tasks];
  }

  getPendingTasks() {
    return this.tasks.filter((t) => !t.completed);
  }

  getCompletedTasks() {
    return this.tasks.filter((t) => t.completed);
  }

  getTasksByPriority(priority) {
    return this.tasks.filter((t) => t.priority === priority);
  }

  getOverdueTasks() {
    const now = new Date();
    return this.tasks.filter((t) => !t.completed && t.dueDate && t.dueDate < now);
  }

  updateTask(id, updates) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      throw new Error(`Task with id ${id} not found`);
    }

    if (updates.title !== undefined) {
      if (typeof updates.title !== 'string' || updates.title.trim().length === 0) {
        throw new Error('Task title cannot be empty');
      }
      task.title = updates.title.trim();
    }

    if (updates.priority !== undefined) {
      const validPriorities = ['low', 'medium', 'high', 'critical'];
      if (!validPriorities.includes(updates.priority)) {
        throw new Error(`Invalid priority. Must be one of: ${validPriorities.join(', ')}`);
      }
      task.priority = updates.priority;
    }

    if (updates.dueDate !== undefined) {
      if (updates.dueDate && isNaN(new Date(updates.dueDate).getTime())) {
        throw new Error('Invalid due date');
      }
      task.dueDate = updates.dueDate ? new Date(updates.dueDate) : null;
    }

    return task;
  }

  getStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const overdue = this.getOverdueTasks().length;

    return { total, completed, pending, overdue };
  }

  sortByPriority() {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return [...this.tasks].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  }

  sortByDueDate() {
    return [...this.tasks].sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate - b.dueDate;
    });
  }
}

module.exports = TaskManager;
