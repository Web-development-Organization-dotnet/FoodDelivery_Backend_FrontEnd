import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { KanbanBoardComponent } from './kanban-board.component';
import { KanbanService } from '../../Service/Kanban-Board/kanban.service';
import { KanbanTask } from '../../Models/kanban.model';

describe('KanbanBoardComponent', () => {
  let component: KanbanBoardComponent;
  let fixture: ComponentFixture<KanbanBoardComponent>;
  let kanbanService: jasmine.SpyObj<KanbanService>;

  let task: KanbanTask;

  beforeEach(async () => {
    task = {
      task_id: 7,
      title: 'Test task',
      description: 'Task details',
      status: 'Todo',
      priority: 'Medium',
      created_by: 1,
      assigned_to: 1,
      created_by_name: 'Indranil',
      assigned_to_name: 'Indranil',
      created_date: '2026-01-01T10:00:00',
      due_date: null
    };

    kanbanService = jasmine.createSpyObj<KanbanService>('KanbanService', [
      'getUsers',
      'getTasksByUser',
      'getTaskHistory',
      'getTaskComments',
      'updateTaskStatus',
      'updateTaskAssignee',
      'addTaskComment',
      'createTask'
    ]);
    kanbanService.getUsers.and.returnValue(of([
      {
        user_id: 1,
        user_name: 'Indranil',
        email: '',
        status: 'Active'
      },
      {
        user_id: 2,
        user_name: 'Pratik',
        email: '',
        status: 'Active'
      }
    ]));
    kanbanService.getTasksByUser.and.returnValue(of([task]));
    kanbanService.getTaskHistory.and.returnValue(of([]));
    kanbanService.getTaskComments.and.returnValue(of([]));
    kanbanService.updateTaskStatus.and.returnValue(of({
      message: 'TASK STATUS UPDATED SUCCESSFULLY'
    }));
    kanbanService.updateTaskAssignee.and.returnValue(of({
      task_id: 7,
      assigned_to: 2,
      assigned_to_name: 'Pratik',
      message: 'TASK ASSIGNED SUCCESSFULLY'
    }));
    kanbanService.addTaskComment.and.returnValue(of({
      comment_id: 3,
      task_id: 7,
      user_id: 1,
      user_name: 'Indranil',
      comment: 'Looks good',
      created_date: '2026-01-01T10:00:00'
    }));
    kanbanService.createTask.and.returnValue(of({
      message: 'TASK CREATED SUCCESSFULLY'
    }));

    await TestBed.configureTestingModule({
      imports: [KanbanBoardComponent],
      providers: [{ provide: KanbanService, useValue: kanbanService }]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(KanbanBoardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('moves a task to the dropped status and persists the change', () => {
    const dragStart = new Event('dragstart') as DragEvent;
    const drop = new Event('drop', { cancelable: true }) as DragEvent;
    component.onTaskDragStart(dragStart, task);

    component.onTaskDrop(drop, 'InProgress');

    expect(task.status).toBe('InProgress');
    expect(kanbanService.updateTaskStatus).toHaveBeenCalledWith({
      user_id: 1,
      task_id: 7,
      status: 'InProgress'
    });
    expect(component.toastMessage).toBe('Task status updated.');
  });

  it('loads task history and comments when a task is opened', () => {
    component.openTaskDetails(task);

    expect(component.showTaskDetails).toBeTrue();
    expect(kanbanService.getTaskHistory).toHaveBeenCalledWith(7, 1);
    expect(kanbanService.getTaskComments).toHaveBeenCalledWith(7, 1);
  });

  it('saves comments from the task details panel', () => {
    component.openTaskDetails(task);
    component.commentText = '  Looks good  ';

    component.addComment();

    expect(kanbanService.addTaskComment).toHaveBeenCalledWith({
      task_id: 7,
      user_id: 1,
      comment: 'Looks good'
    });
    expect(component.taskComments[0].comment).toBe('Looks good');
  });

  it('creates a task assigned to the selected user', () => {
    component.openCreateTaskModal();
    component.taskForm.title = 'Assigned task';
    component.taskForm.assigned_to = 2;

    component.saveTask();

    expect(kanbanService.createTask).toHaveBeenCalledWith(jasmine.objectContaining({
      user_id: 1,
      assigned_to: 2,
      title: 'Assigned task'
    }));
  });

  it('updates the assignee directly from a task card', () => {
    component.changeTaskAssignee(task, 2);

    expect(kanbanService.updateTaskAssignee).toHaveBeenCalledWith({
      user_id: 1,
      task_id: 7,
      assigned_to: 2
    });
    expect(task.assigned_to).toBe(2);
    expect(task.assigned_to_name).toBe('Pratik');
    expect(component.toastMessage).toBe('Task assigned to Pratik.');
  });

  it('marks completed task cards as done', () => {
    task.status = 'Done';
    fixture.detectChanges();

    const card = fixture.nativeElement.querySelector('.task-card');
    expect(card.classList).toContain('task-done');
  });
});
