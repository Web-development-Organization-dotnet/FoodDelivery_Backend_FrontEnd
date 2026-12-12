
import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { KanbanService } from '../../Service/Kanban-Board/kanban.service';

import {
  KanbanUser,
  KanbanTask,
  CreateKanbanTask,
  UpdateKanbanTask,
  KanbanTaskHistory,
  KanbanTaskComment
} from '../../Models/kanban.model';

type ToastType = 'success' | 'error';

@Component({
  selector: 'app-kanban',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './kanban-board.component.html',
  styleUrls: ['./kanban-board.component.css']
})
export class KanbanBoardComponent implements OnInit, OnDestroy {

  users: KanbanUser[] = [];
  tasks: KanbanTask[] = [];

  selectedUserId: number | null = null;

  loading = false;
  saving = false;
  toastMessage = '';
  toastType: ToastType = 'success';

  showTaskModal = false;
  showTaskDetails = false;
  isEditMode = false;
  detailLoading = false;
  savingComment = false;
  commentText = '';

  editingTaskId: number | null = null;
  selectedTask: KanbanTask | null = null;
  taskHistory: KanbanTaskHistory[] = [];
  taskComments: KanbanTaskComment[] = [];
  draggedTaskId: number | null = null;
  dragOverStatus: KanbanTask['status'] | null = null;
  private readonly updatingAssigneeTaskIds = new Set<number>();
  private detailsRequestId = 0;
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  taskForm: CreateKanbanTask = this.getEmptyTaskForm();

  readonly statuses: KanbanTask['status'][] = ['Todo', 'InProgress', 'Done'];

  constructor(private kanbanService: KanbanService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  ngOnDestroy(): void {
    this.dismissToast();
  }

  showToast(message: string, type: ToastType = 'success'): void {
    this.dismissToast();
    this.toastMessage = message;
    this.toastType = type;
    this.toastTimeout = setTimeout(() => {
      this.toastMessage = '';
      this.toastTimeout = null;
    }, 4000);
  }

  dismissToast(): void {
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
      this.toastTimeout = null;
    }
    this.toastMessage = '';
  }

  // Initial form
  private getEmptyTaskForm(): CreateKanbanTask {
    return {
      user_id: 0,
      assigned_to: 0,
      title: '',
      description: '',
      priority: 'Medium',
      due_date: null
    };
  }

  // Load users
  loadUsers(): void {
    this.loading = true;

    this.kanbanService.getUsers().subscribe({
      next: (response) => {
        this.users = response || [];

        if (this.users.length > 0) {
          this.selectedUserId = this.users[0].user_id;
          this.loadTasks();
        } else {
          this.tasks = [];
          this.loading = false;
        }
      },
      error: (error) => {
        this.loading = false;
        this.showToast('Unable to load Kanban users.', 'error');
        console.error(error);
      }
    });
  }

  // Change selected user
  onUserChange(): void {
    this.tasks = [];
    this.closeTaskDetails();
    this.loadTasks();
  }

  // Load tasks for selected user
  loadTasks(): void {
    if (!this.selectedUserId) {
      this.tasks = [];
      this.loading = false;
      return;
    }

    this.loading = true;

    this.kanbanService.getTasksByUser(this.selectedUserId).subscribe({
      next: (response) => {
        this.tasks = response || [];
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.showToast('Unable to load tasks.', 'error');
        console.error(error);
      }
    });
  }

  // Filter tasks by status
  getTasksByStatus(status: KanbanTask['status']): KanbanTask[] {
    return this.tasks.filter(
      task => task.status === status
    );
  }

  getUserInitials(name: string): string {
    return (name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  }

  onTaskDragStart(event: DragEvent, task: KanbanTask): void {
    this.draggedTaskId = task.task_id;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(task.task_id));
    }
  }

  onTaskDragEnd(): void {
    this.draggedTaskId = null;
    this.dragOverStatus = null;
  }

  onColumnDragOver(event: DragEvent, status: KanbanTask['status']): void {
    event.preventDefault();
    this.dragOverStatus = status;
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  onTaskDrop(event: DragEvent, status: KanbanTask['status']): void {
    event.preventDefault();
    const droppedTaskId = Number(event.dataTransfer?.getData('text/plain'));
    const taskId = Number.isInteger(droppedTaskId) && droppedTaskId > 0
      ? droppedTaskId
      : this.draggedTaskId;
    const task = this.tasks.find(item => item.task_id === taskId);

    this.onTaskDragEnd();
    if (task) {
      this.changeTaskStatus(task, status);
    }
  }

  openTaskDetails(task: KanbanTask): void {
    if (!this.selectedUserId) {
      return;
    }

    this.selectedTask = task;
    this.showTaskDetails = true;
    this.detailLoading = true;
    this.taskHistory = [];
    this.taskComments = [];
    this.commentText = '';
    const requestId = ++this.detailsRequestId;

    let completedRequests = 0;
    const finishRequest = (): void => {
      if (requestId !== this.detailsRequestId) {
        return;
      }
      completedRequests += 1;
      this.detailLoading = completedRequests < 2;
    };

    this.kanbanService.getTaskHistory(task.task_id, this.selectedUserId).subscribe({
      next: history => {
        if (requestId === this.detailsRequestId) {
          this.taskHistory = history;
        }
        finishRequest();
      },
      error: error => {
        if (requestId === this.detailsRequestId) {
          this.showToast('Unable to load task history.', 'error');
        }
        console.error(error);
        finishRequest();
      }
    });

    this.kanbanService.getTaskComments(task.task_id, this.selectedUserId).subscribe({
      next: comments => {
        if (requestId === this.detailsRequestId) {
          this.taskComments = comments;
        }
        finishRequest();
      },
      error: error => {
        if (requestId === this.detailsRequestId) {
          this.showToast('Unable to load task comments.', 'error');
        }
        console.error(error);
        finishRequest();
      }
    });
  }

  closeTaskDetails(): void {
    this.detailsRequestId += 1;
    this.showTaskDetails = false;
    this.selectedTask = null;
    this.taskHistory = [];
    this.taskComments = [];
    this.commentText = '';
  }

  addComment(): void {
    const comment = this.commentText.trim();
    if (!comment || !this.selectedTask || !this.selectedUserId || this.savingComment) {
      return;
    }

    this.savingComment = true;
    this.kanbanService.addTaskComment({
      task_id: this.selectedTask.task_id,
      user_id: this.selectedUserId,
      comment
    }).subscribe({
      next: savedComment => {
        this.taskComments = [...this.taskComments, savedComment];
        this.commentText = '';
        this.savingComment = false;
        this.showToast('Comment posted.');
      },
      error: error => {
        this.savingComment = false;
        this.showToast('Unable to add comment.', 'error');
        console.error(error);
      }
    });
  }

  // Open create task modal
  openCreateTaskModal(): void {
    if (!this.selectedUserId) {
      this.showToast('Please select a user first.', 'error');
      return;
    }

    this.isEditMode = false;
    this.editingTaskId = null;
    this.taskForm = this.getEmptyTaskForm();
    this.taskForm.user_id = this.selectedUserId;
    this.taskForm.assigned_to = this.selectedUserId;

    this.dismissToast();
    this.showTaskModal = true;
  }

  // Open edit task modal
  openEditTaskModal(task: KanbanTask): void {
    this.isEditMode = true;
    this.editingTaskId = task.task_id;

    this.taskForm = {
      user_id: this.selectedUserId!,
      assigned_to: task.assigned_to,
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      due_date: task.due_date
        ? task.due_date.substring(0, 10)
        : null
    };

    this.dismissToast();
    this.showTaskModal = true;
  }

  // Close modal
  closeTaskModal(): void {
    this.showTaskModal = false;
    this.isEditMode = false;
    this.taskForm = this.getEmptyTaskForm();
    this.editingTaskId = null;
  }

  // Save task
  saveTask(): void {
    if (!this.selectedUserId) {
      this.showToast('Please select a user.', 'error');
      return;
    }

    if (!this.taskForm.title.trim()) {
      this.showToast('Task title is required.', 'error');
      return;
    }

    this.saving = true;
    this.dismissToast();

    const payload: CreateKanbanTask = {
      user_id: this.selectedUserId,
      assigned_to: this.taskForm.assigned_to,
      title: this.taskForm.title.trim(),
      description: this.taskForm.description,
      priority: this.taskForm.priority,
      due_date: this.taskForm.due_date || null
    };

    if (this.isEditMode && this.editingTaskId !== null) {

      const updatePayload: UpdateKanbanTask = payload;

      this.kanbanService.updateTask(
        this.editingTaskId,
        updatePayload
      ).subscribe({
        next: response => {
          this.saving = false;
          if (response.message !== 'TASK UPDATED SUCCESSFULLY') {
            this.showToast(response.message || 'Unable to update task.', 'error');
            return;
          }
          this.showToast('Task updated successfully.');
          this.closeTaskModal();
          this.loadTasks();
        },
        error: (error) => {
          this.saving = false;
          this.showToast('Unable to update task.', 'error');
          console.error(error);
        }
      });

    } else {

      this.kanbanService.createTask(payload).subscribe({
        next: response => {
          this.saving = false;
          if (response.message !== 'TASK CREATED SUCCESSFULLY') {
            this.showToast(response.message || 'Unable to create task.', 'error');
            return;
          }
          this.showToast('Task created successfully.');
          this.closeTaskModal();
          this.loadTasks();
        },
        error: (error) => {
          this.saving = false;
          this.showToast('Unable to create task.', 'error');
          console.error(error);
        }
      });
    }
  }

  // Change task status
  changeTaskStatus(task: KanbanTask, newStatus: KanbanTask['status']): void {
    if (!this.selectedUserId || task.status === newStatus) {
      return;
    }

    const previousStatus = task.status;
    task.status = newStatus as KanbanTask['status'];

    this.kanbanService.updateTaskStatus({
      user_id: this.selectedUserId,
      task_id: task.task_id,
      status: newStatus
    }).subscribe({
      next: response => {
        if (response.message !== 'TASK STATUS UPDATED SUCCESSFULLY') {
          task.status = previousStatus;
          this.showToast(response.message || 'Unable to update task status.', 'error');
          return;
        }
        this.showToast('Task status updated.');
        if (this.selectedTask?.task_id === task.task_id && this.selectedUserId) {
          this.kanbanService.getTaskHistory(task.task_id, this.selectedUserId).subscribe({
            next: history => this.taskHistory = history,
            error: error => {
              this.showToast('Unable to refresh task history.', 'error');
              console.error(error);
            }
          });
        }
      },
      error: (error) => {
        task.status = previousStatus;
        this.showToast('Unable to update task status.', 'error');
        console.error(error);
      }
    });
  }

  isAssigneeUpdating(taskId: number): boolean {
    return this.updatingAssigneeTaskIds.has(taskId);
  }

  changeTaskAssignee(task: KanbanTask, assignedToId: number): void {
    if (
      !this.selectedUserId ||
      this.selectedUserId !== task.created_by ||
      assignedToId === task.assigned_to ||
      this.isAssigneeUpdating(task.task_id)
    ) {
      return;
    }

    const assignee = this.users.find(user => user.user_id === assignedToId);
    if (!assignee) {
      return;
    }

    const previousAssigneeId = task.assigned_to;
    const previousAssigneeName = task.assigned_to_name;
    task.assigned_to = assignee.user_id;
    task.assigned_to_name = assignee.user_name;
    this.updatingAssigneeTaskIds.add(task.task_id);
    this.dismissToast();

    this.kanbanService.updateTaskAssignee({
      user_id: this.selectedUserId,
      task_id: task.task_id,
      assigned_to: assignedToId
    }).subscribe({
      next: response => {
        this.updatingAssigneeTaskIds.delete(task.task_id);
        if (response.message !== 'TASK ASSIGNED SUCCESSFULLY') {
          task.assigned_to = previousAssigneeId;
          task.assigned_to_name = previousAssigneeName;
          this.showToast(response.message || 'Unable to update task assignee.', 'error');
          return;
        }

        task.assigned_to = response.assigned_to;
        task.assigned_to_name = response.assigned_to_name;
        this.showToast(`Task assigned to ${response.assigned_to_name}.`);
        if (this.selectedTask?.task_id === task.task_id && this.selectedUserId) {
          this.kanbanService.getTaskHistory(task.task_id, this.selectedUserId).subscribe({
            next: history => this.taskHistory = history,
            error: error => {
              this.showToast('Unable to refresh task history.', 'error');
              console.error(error);
            }
          });
        }
      },
      error: error => {
        this.updatingAssigneeTaskIds.delete(task.task_id);
        task.assigned_to = previousAssigneeId;
        task.assigned_to_name = previousAssigneeName;
        this.showToast('Unable to update task assignee.', 'error');
        console.error(error);
      }
    });
  }

  // Delete task
  deleteTask(task: KanbanTask): void {
    if (!this.selectedUserId) {
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) {
      return;
    }

    this.kanbanService.deleteTask(
      task.task_id,
      this.selectedUserId
    ).subscribe({
      next: response => {
        if (response !== 'TASK DELETED SUCCESSFULLY') {
          this.showToast(response || 'Unable to delete task.', 'error');
          return;
        }
        this.tasks = this.tasks.filter(
          t => t.task_id !== task.task_id
        );

        this.showToast('Task deleted successfully.');
      },
      error: (error) => {
        this.showToast('Unable to delete task.', 'error');
        console.error(error);
      }
    });
  }

  // User name
  get selectedUserName(): string {
    return this.users.find(
      user => user.user_id === this.selectedUserId
    )?.user_name || '';
  }

}
