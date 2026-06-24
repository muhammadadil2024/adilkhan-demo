const TaskManager = require('../../src/services/taskManager');

describe('TaskManager Service', () => {
  let tm;

  beforeEach(() => {
    tm = new TaskManager();
  });

  describe('addTask', () => {
    test('adds a task with default priority', () => {
      const task = tm.addTask('Test task');
      expect(task.title).toBe('Test task');
      expect(task.priority).toBe('medium');
      expect(task.completed).toBe(false);
      expect(task.id).toBe(1);
    });

    test('adds a task with custom priority', () => {
      const task = tm.addTask('Urgent task', 'critical');
      expect(task.priority).toBe('critical');
    });

    test('adds a task with due date', () => {
      const task = tm.addTask('Deadline task', 'high', '2026-12-31');
      expect(task.dueDate).toBeInstanceOf(Date);
    });

    test('throws on empty title', () => {
      expect(() => tm.addTask('')).toThrow('Task title is required');
    });

    test('throws on null title', () => {
      expect(() => tm.addTask(null)).toThrow('Task title is required');
    });

    test('throws on non-string title', () => {
      expect(() => tm.addTask(123)).toThrow('Task title is required');
    });

    test('throws on whitespace-only title', () => {
      expect(() => tm.addTask('   ')).toThrow('Task title is required');
    });

    test('throws on invalid priority', () => {
      expect(() => tm.addTask('Task', 'urgent')).toThrow('Invalid priority');
    });

    test('throws on invalid due date', () => {
      expect(() => tm.addTask('Task', 'medium', 'not-a-date')).toThrow('Invalid due date');
    });

    test('trims whitespace from title', () => {
      const task = tm.addTask('  trimmed  ');
      expect(task.title).toBe('trimmed');
    });

    test('increments id for each task', () => {
      const t1 = tm.addTask('First');
      const t2 = tm.addTask('Second');
      expect(t2.id).toBe(t1.id + 1);
    });
  });

  describe('completeTask', () => {
    test('marks a task as completed', () => {
      const task = tm.addTask('Complete me');
      const completed = tm.completeTask(task.id);
      expect(completed.completed).toBe(true);
      expect(completed.completedAt).toBeInstanceOf(Date);
    });

    test('throws if task not found', () => {
      expect(() => tm.completeTask(999)).toThrow('Task with id 999 not found');
    });

    test('throws if task already completed', () => {
      const task = tm.addTask('Done task');
      tm.completeTask(task.id);
      expect(() => tm.completeTask(task.id)).toThrow('already completed');
    });
  });

  describe('removeTask', () => {
    test('removes a task and returns it', () => {
      const task = tm.addTask('Remove me');
      const removed = tm.removeTask(task.id);
      expect(removed.title).toBe('Remove me');
      expect(tm.getAllTasks()).toHaveLength(0);
    });

    test('throws if task not found', () => {
      expect(() => tm.removeTask(999)).toThrow('Task with id 999 not found');
    });
  });

  describe('getTask', () => {
    test('returns a task by id', () => {
      const task = tm.addTask('Find me');
      expect(tm.getTask(task.id).title).toBe('Find me');
    });

    test('throws if task not found', () => {
      expect(() => tm.getTask(999)).toThrow('Task with id 999 not found');
    });
  });

  describe('getAllTasks', () => {
    test('returns all tasks', () => {
      tm.addTask('Task 1');
      tm.addTask('Task 2');
      expect(tm.getAllTasks()).toHaveLength(2);
    });

    test('returns a copy of the array', () => {
      tm.addTask('Task 1');
      const tasks = tm.getAllTasks();
      tasks.push({ title: 'fake' });
      expect(tm.getAllTasks()).toHaveLength(1);
    });
  });

  describe('getPendingTasks', () => {
    test('returns only pending tasks', () => {
      const t1 = tm.addTask('Pending');
      tm.addTask('Also pending');
      tm.completeTask(t1.id);
      expect(tm.getPendingTasks()).toHaveLength(1);
    });
  });

  describe('getCompletedTasks', () => {
    test('returns only completed tasks', () => {
      const t1 = tm.addTask('Complete me');
      tm.addTask('Leave me');
      tm.completeTask(t1.id);
      expect(tm.getCompletedTasks()).toHaveLength(1);
    });
  });

  describe('getTasksByPriority', () => {
    test('filters tasks by priority', () => {
      tm.addTask('Low', 'low');
      tm.addTask('High', 'high');
      tm.addTask('Also high', 'high');
      expect(tm.getTasksByPriority('high')).toHaveLength(2);
    });
  });

  describe('getOverdueTasks', () => {
    test('returns tasks past due date', () => {
      tm.addTask('Overdue', 'medium', '2020-01-01');
      tm.addTask('Future', 'medium', '2030-12-31');
      expect(tm.getOverdueTasks()).toHaveLength(1);
    });

    test('does not include completed overdue tasks', () => {
      const task = tm.addTask('Overdue done', 'medium', '2020-01-01');
      tm.completeTask(task.id);
      expect(tm.getOverdueTasks()).toHaveLength(0);
    });

    test('does not include tasks without due date', () => {
      tm.addTask('No date');
      expect(tm.getOverdueTasks()).toHaveLength(0);
    });
  });

  describe('updateTask', () => {
    test('updates task title', () => {
      const task = tm.addTask('Original');
      const updated = tm.updateTask(task.id, { title: 'Updated' });
      expect(updated.title).toBe('Updated');
    });

    test('updates task priority', () => {
      const task = tm.addTask('Task', 'low');
      const updated = tm.updateTask(task.id, { priority: 'high' });
      expect(updated.priority).toBe('high');
    });

    test('updates task due date', () => {
      const task = tm.addTask('Task');
      const updated = tm.updateTask(task.id, { dueDate: '2026-06-30' });
      expect(updated.dueDate).toBeInstanceOf(Date);
    });

    test('clears due date when set to null', () => {
      const task = tm.addTask('Task', 'medium', '2026-12-31');
      const updated = tm.updateTask(task.id, { dueDate: null });
      expect(updated.dueDate).toBeNull();
    });

    test('throws if task not found', () => {
      expect(() => tm.updateTask(999, { title: 'x' })).toThrow('not found');
    });

    test('throws on empty title', () => {
      const task = tm.addTask('Task');
      expect(() => tm.updateTask(task.id, { title: '' })).toThrow('cannot be empty');
    });

    test('throws on invalid priority', () => {
      const task = tm.addTask('Task');
      expect(() => tm.updateTask(task.id, { priority: 'invalid' })).toThrow('Invalid priority');
    });

    test('throws on invalid due date', () => {
      const task = tm.addTask('Task');
      expect(() => tm.updateTask(task.id, { dueDate: 'bad-date' })).toThrow('Invalid due date');
    });
  });

  describe('getStats', () => {
    test('returns correct statistics', () => {
      tm.addTask('Task 1', 'medium', '2020-01-01');
      const t2 = tm.addTask('Task 2');
      tm.addTask('Task 3');
      tm.completeTask(t2.id);

      const stats = tm.getStats();
      expect(stats.total).toBe(3);
      expect(stats.completed).toBe(1);
      expect(stats.pending).toBe(2);
      expect(stats.overdue).toBe(1);
    });
  });

  describe('sortByPriority', () => {
    test('sorts tasks by priority order', () => {
      tm.addTask('Low', 'low');
      tm.addTask('Critical', 'critical');
      tm.addTask('Medium', 'medium');
      tm.addTask('High', 'high');

      const sorted = tm.sortByPriority();
      expect(sorted[0].priority).toBe('critical');
      expect(sorted[1].priority).toBe('high');
      expect(sorted[2].priority).toBe('medium');
      expect(sorted[3].priority).toBe('low');
    });
  });

  describe('sortByDueDate', () => {
    test('sorts tasks by due date', () => {
      tm.addTask('Later', 'medium', '2030-12-31');
      tm.addTask('Sooner', 'medium', '2025-01-01');
      tm.addTask('No date');

      const sorted = tm.sortByDueDate();
      expect(sorted[0].title).toBe('Sooner');
      expect(sorted[1].title).toBe('Later');
      expect(sorted[2].title).toBe('No date');
    });

    test('handles tasks with no due dates', () => {
      tm.addTask('No date 1');
      tm.addTask('No date 2');
      const sorted = tm.sortByDueDate();
      expect(sorted).toHaveLength(2);
    });
  });
});
