
export interface KanbanUser {
  user_id: number;
  user_name: string;
  email: string;
  status: string;
}

export interface KanbanTask {
  task_id: number;
  title: string;
  description: string;
  status: 'Todo' | 'InProgress' | 'Done';
  priority: 'Low' | 'Medium' | 'High';
  created_by: number;
  assigned_to: number;
  created_by_name: string;
  assigned_to_name: string;
  due_date?: string | null;
  created_date: string;
  updated_date?: string | null;
}

export interface CreateKanbanTask {
  user_id: number;
  assigned_to: number;
  title: string;
  description: string;
  priority: string;
  due_date?: string | null;
}

export interface UpdateKanbanTask {
  user_id: number;
  assigned_to: number;
  title: string;
  description: string;
  priority: string;
  due_date?: string | null;
}

export interface UpdateKanbanTaskStatus {
  user_id: number;
  task_id: number;
  status: KanbanTask['status'];
}

export interface UpdateKanbanTaskAssignee {
  user_id: number;
  task_id: number;
  assigned_to: number;
}

export interface UpdateKanbanTaskAssigneeResponse {
  task_id: number;
  assigned_to: number;
  assigned_to_name: string;
  message: string;
}

export interface KanbanTaskHistory {
  history_id: number;
  task_id: number;
  action: string;
  old_status: KanbanTask['status'] | null;
  new_status: KanbanTask['status'] | null;
  user_name: string;
  created_date: string;
}

export interface KanbanTaskComment {
  comment_id: number;
  task_id: number;
  user_id: number;
  user_name: string;
  comment: string;
  created_date: string;
}

export interface CreateKanbanTaskComment {
  task_id: number;
  user_id: number;
  comment: string;
}
