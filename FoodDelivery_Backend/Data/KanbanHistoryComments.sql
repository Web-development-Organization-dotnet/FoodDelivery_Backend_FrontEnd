IF OBJECT_ID('dbo.tbl_kanban_task_history', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.tbl_kanban_task_history
    (
        history_id INT IDENTITY(1,1) PRIMARY KEY,
        task_id INT NOT NULL,
        user_id INT NOT NULL,
        action NVARCHAR(50) NOT NULL,
        old_status NVARCHAR(30) NULL,
        new_status NVARCHAR(30) NULL,
        created_date DATETIME NOT NULL DEFAULT GETDATE(),
        CONSTRAINT FK_KanbanTaskHistory_Task
            FOREIGN KEY (task_id) REFERENCES dbo.tbl_kanban_task(task_id)
            ON DELETE CASCADE,
        CONSTRAINT FK_KanbanTaskHistory_User
            FOREIGN KEY (user_id) REFERENCES dbo.tbl_kanban_user(user_id)
    );

    CREATE INDEX IX_KanbanTaskHistory_Task
        ON dbo.tbl_kanban_task_history(task_id, created_date DESC);
END;
GO

IF OBJECT_ID('dbo.tbl_kanban_task_comment', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.tbl_kanban_task_comment
    (
        comment_id INT IDENTITY(1,1) PRIMARY KEY,
        task_id INT NOT NULL,
        user_id INT NOT NULL,
        comment NVARCHAR(2000) NOT NULL,
        created_date DATETIME NOT NULL DEFAULT GETDATE(),
        CONSTRAINT FK_KanbanTaskComment_Task
            FOREIGN KEY (task_id) REFERENCES dbo.tbl_kanban_task(task_id)
            ON DELETE CASCADE,
        CONSTRAINT FK_KanbanTaskComment_User
            FOREIGN KEY (user_id) REFERENCES dbo.tbl_kanban_user(user_id)
    );

    CREATE INDEX IX_KanbanTaskComment_Task
        ON dbo.tbl_kanban_task_comment(task_id, created_date);
END;
GO

INSERT INTO dbo.tbl_kanban_task_history
    (task_id, user_id, action, new_status, created_date)
SELECT t.task_id, t.created_by, 'Created', t.status, t.created_date
FROM dbo.tbl_kanban_task AS t
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.tbl_kanban_task_history AS h
    WHERE h.task_id = t.task_id
      AND h.action = 'Created'
);
GO
