
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  KanbanUser,
  KanbanTask,
  CreateKanbanTask,
  UpdateKanbanTask,
  UpdateKanbanTaskStatus,
  UpdateKanbanTaskAssignee,
  UpdateKanbanTaskAssigneeResponse,
  KanbanTaskHistory,
  KanbanTaskComment,
  CreateKanbanTaskComment
} from '../../Models/kanban.model';

@Injectable({
  providedIn: 'root'
})
export class KanbanService {

  private apiUrl = 'https://localhost:44369/api/Kanban';

  constructor(private http: HttpClient) {}

  // Get all active Kanban users
  getUsers(): Observable<KanbanUser[]> {
    return this.http.get<KanbanUser[]>(
      `${this.apiUrl}/GetUsers`
    );
  }

  // Get tasks for selected user
  getTasksByUser(userId: number): Observable<KanbanTask[]> {
    return this.http.get<KanbanTask[]>(
      `${this.apiUrl}/GetAllTasks?userId=${userId}`
    );
  }

  // Get task by ID
  getTaskById(taskId: number, userId: number): Observable<KanbanTask> {
    return this.http.get<KanbanTask>(
      `${this.apiUrl}/GetTaskById?taskId=${taskId}&userId=${userId}`
    );
  }

  // Create task
  createTask(task: CreateKanbanTask): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/CreateTask`,
      task
    );
  }

  // Update task details
  updateTask(
    taskId: number,
    task: UpdateKanbanTask
  ): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/UpdateTask?taskId=${taskId}`,
      task
    );
  }

  // Update task status
  updateTaskStatus(
    task: UpdateKanbanTaskStatus
  ): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/UpdateTaskStatus`,
      task
    );
  }

  updateTaskAssignee(
    assignment: UpdateKanbanTaskAssignee
  ): Observable<UpdateKanbanTaskAssigneeResponse> {
    return this.http.put<UpdateKanbanTaskAssigneeResponse>(
      `${this.apiUrl}/UpdateTaskAssignee`,
      assignment
    );
  }

  getTaskHistory(taskId: number, userId: number): Observable<KanbanTaskHistory[]> {
    return this.http.get<KanbanTaskHistory[]>(
      `${this.apiUrl}/GetTaskHistory?taskId=${taskId}&userId=${userId}`
    );
  }

  getTaskComments(taskId: number, userId: number): Observable<KanbanTaskComment[]> {
    return this.http.get<KanbanTaskComment[]>(
      `${this.apiUrl}/GetTaskComments?taskId=${taskId}&userId=${userId}`
    );
  }

  addTaskComment(comment: CreateKanbanTaskComment): Observable<KanbanTaskComment> {
    return this.http.post<KanbanTaskComment>(
      `${this.apiUrl}/AddTaskComment`,
      comment
    );
  }

  // Delete task
  deleteTask(taskId: number, userId: number): Observable<any> {
    return this.http.delete<any>(
      `${this.apiUrl}/DeleteTask?taskId=${taskId}&userId=${userId}`
    );
  }
}
