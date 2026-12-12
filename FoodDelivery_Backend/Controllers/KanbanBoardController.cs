
using FoodDelivery_Backend.Data;
using FoodDelivery_Backend.Models;
using FoodDelivery_Backend.Models.ResponseModel;
using System;
using System.Collections.Generic;
using System.Data.Entity;
using System.Linq;
using System.Threading.Tasks;
using System.Web.Http;

namespace FoodDelivery_Backend.Controllers
{
    public class KanbanController : ApiController
    {
        Food_Delivery_DbEntities db_obj =
            new Food_Delivery_DbEntities();


        // ==========================================
        // GET: api/Kanban/GetUsers
        // Get all active Kanban users
        // ==========================================

        [HttpGet]
        [ActionName("GetUsers")]
        public async Task<List<KanbanUserResponse>> GetUsers()
        {
            try
            {
                var query = await db_obj.tbl_kanban_user
                    .Where(a => a.status == "Active")
                    .Select(a => new KanbanUserResponse
                    {
                        user_id = a.user_id,
                        user_name = a.user_name,
                        email = a.email,
                        status = a.status
                    })
                    .ToListAsync();

                return query;
            }
            catch (Exception e)
            {
                return new List<KanbanUserResponse>
                {
                    new KanbanUserResponse
                    {
                        message = e.Message
                    }
                };
            }
        }


        // ==========================================
        // GET: api/Kanban/GetAllTasks?userId=1
        // Get tasks created by or assigned to selected user
        // ==========================================

        [HttpGet]
        [ActionName("GetAllTasks")]
        public async Task<List<KanbanTaskResponse>> GetAllTasks(int userId)
        {
            try
            {
                var query = await (
                    from t in db_obj.tbl_kanban_task
                    join u in db_obj.tbl_kanban_user
                        on t.assigned_to equals u.user_id
                    where t.assigned_to == userId || t.created_by == userId
                    orderby t.created_date descending
                    select new KanbanTaskResponse
                    {
                        task_id = t.task_id,
                        title = t.title,
                        description = t.description,
                        status = t.status,
                        priority = t.priority,
                        created_by = t.created_by,
                        assigned_to = t.assigned_to,

                        created_by_name = db_obj.tbl_kanban_user
                            .Where(a => a.user_id == t.created_by)
                            .Select(a => a.user_name)
                            .FirstOrDefault(),

                        assigned_to_name = u.user_name,

                        due_date = t.due_date,
                        created_date = t.created_date,
                        updated_date = t.updated_date
                    }
                ).ToListAsync();

                return query;
            }
            catch (Exception e)
            {
                return new List<KanbanTaskResponse>
                {
                    new KanbanTaskResponse
                    {
                        message = e.Message
                    }
                };
            }
        }


        // ==========================================
        // GET: api/Kanban/GetTaskById?taskId=1&userId=1
        // ==========================================

        [HttpGet]
        [ActionName("GetTaskById")]
        public async Task<KanbanTaskResponse> GetTaskById(
            int taskId, int userId)
        {
            try
            {
                var query = await (
                    from t in db_obj.tbl_kanban_task
                    where t.task_id == taskId
                          && (t.assigned_to == userId || t.created_by == userId)
                    select new KanbanTaskResponse
                    {
                        task_id = t.task_id,
                        title = t.title,
                        description = t.description,
                        status = t.status,
                        priority = t.priority,
                        created_by = t.created_by,
                        assigned_to = t.assigned_to,

                        created_by_name = db_obj.tbl_kanban_user
                            .Where(a => a.user_id == t.created_by)
                            .Select(a => a.user_name)
                            .FirstOrDefault(),

                        assigned_to_name = db_obj.tbl_kanban_user
                            .Where(a => a.user_id == t.assigned_to)
                            .Select(a => a.user_name)
                            .FirstOrDefault(),

                        due_date = t.due_date,
                        created_date = t.created_date,
                        updated_date = t.updated_date,
                        message = "RECORD FOUND"
                    }
                ).FirstOrDefaultAsync();

                return query ?? new KanbanTaskResponse
                {
                    message = "TASK NOT FOUND"
                };
            }
            catch (Exception e)
            {
                return new KanbanTaskResponse
                {
                    message = e.Message
                };
            }
        }


        // ==========================================
        // POST: api/Kanban/CreateTask
        // Create a task on behalf of the selected user and assign it to an active user
        // ==========================================

        [HttpPost]
        [ActionName("CreateTask")]
        public async Task<KanbanTaskResponse> CreateTask(
            [FromBody] KanbanTaskRequest val)
        {
            try
            {
                if (val == null ||
                    string.IsNullOrWhiteSpace(val.title))
                {
                    return new KanbanTaskResponse
                    {
                        message = "TASK TITLE IS REQUIRED"
                    };
                }

                if (val.title.Trim().Length > 200)
                {
                    return new KanbanTaskResponse
                    {
                        message = "TITLE CANNOT EXCEED 200 CHARACTERS"
                    };
                }

                string priority = val.priority ?? "Medium";

                if (priority != "Low" &&
                    priority != "Medium" &&
                    priority != "High")
                {
                    return new KanbanTaskResponse
                    {
                        message = "INVALID PRIORITY"
                    };
                }

                var user = await db_obj.tbl_kanban_user
                    .FirstOrDefaultAsync(a =>
                        a.user_id == val.user_id &&
                        a.status == "Active");

                if (user == null)
                {
                    return new KanbanTaskResponse
                    {
                        message = "USER NOT FOUND OR INACTIVE"
                    };
                }

                int assignedToId = val.assigned_to > 0
                    ? val.assigned_to
                    : val.user_id;
                var assignedUser = await db_obj.tbl_kanban_user
                    .FirstOrDefaultAsync(a =>
                        a.user_id == assignedToId &&
                        a.status == "Active");

                if (assignedUser == null)
                {
                    return new KanbanTaskResponse
                    {
                        message = "ASSIGNEE NOT FOUND OR INACTIVE"
                    };
                }

                var model = new tbl_kanban_task
                {
                    title = val.title.Trim(),
                    description = val.description,
                    status = "Todo",
                    priority = priority,

                    created_by = val.user_id,
                    assigned_to = assignedToId,

                    due_date = val.due_date,
                    created_date = DateTime.Now,
                    updated_date = null
                };

                using (var transaction = db_obj.Database.BeginTransaction())
                {
                    db_obj.tbl_kanban_task.Add(model);
                    await db_obj.SaveChangesAsync();
                    await db_obj.Database.ExecuteSqlCommandAsync(
                        @"INSERT INTO dbo.tbl_kanban_task_history
                            (task_id, user_id, action, new_status)
                          VALUES (@p0, @p1, @p2, @p3)",
                        model.task_id, val.user_id, "Created", model.status);
                    transaction.Commit();
                }

                return new KanbanTaskResponse
                {
                    task_id = model.task_id,
                    title = model.title,
                    description = model.description,
                    status = model.status,
                    priority = model.priority,
                    created_by = model.created_by,
                    assigned_to = model.assigned_to,
                    created_by_name = user.user_name,
                    assigned_to_name = assignedUser.user_name,
                    due_date = model.due_date,
                    created_date = model.created_date,
                    message = "TASK CREATED SUCCESSFULLY"
                };
            }
            catch (Exception e)
            {
                return new KanbanTaskResponse
                {
                    message = e.Message
                };
            }
        }


        // ==========================================
        // PUT: api/Kanban/UpdateTask?taskId=1
        // Update task details
        // ==========================================

        [HttpPut]
        [ActionName("UpdateTask")]
        public async Task<KanbanTaskResponse> UpdateTask(
            [FromBody] KanbanTaskRequest val,
            int taskId)
        {
            try
            {
                if (val == null ||
                    string.IsNullOrWhiteSpace(val.title))
                {
                    return new KanbanTaskResponse
                    {
                        message = "TASK TITLE IS REQUIRED"
                    };
                }

                if (val.title.Trim().Length > 200)
                {
                    return new KanbanTaskResponse
                    {
                        message = "TITLE CANNOT EXCEED 200 CHARACTERS"
                    };
                }

                string priority = val.priority ?? "Medium";

                if (priority != "Low" &&
                    priority != "Medium" &&
                    priority != "High")
                {
                    return new KanbanTaskResponse
                    {
                        message = "INVALID PRIORITY"
                    };
                }

                var query = await db_obj.tbl_kanban_task
                    .FirstOrDefaultAsync(a =>
                        a.task_id == taskId &&
                        a.created_by == val.user_id);

                if (query != null)
                {
                    int assignedToId = val.assigned_to > 0
                        ? val.assigned_to
                        : query.assigned_to;
                    var assignedUser = await db_obj.tbl_kanban_user
                        .FirstOrDefaultAsync(a =>
                            a.user_id == assignedToId &&
                            a.status == "Active");

                    if (assignedUser == null)
                    {
                        return new KanbanTaskResponse
                        {
                            message = "ASSIGNEE NOT FOUND OR INACTIVE"
                        };
                    }

                    using (var transaction = db_obj.Database.BeginTransaction())
                    {
                        query.title = val.title.Trim();
                        query.description = val.description;
                        query.priority = priority;
                        query.due_date = val.due_date;
                        query.assigned_to = assignedToId;
                        query.updated_date = DateTime.Now;

                        await db_obj.SaveChangesAsync();
                        await db_obj.Database.ExecuteSqlCommandAsync(
                            @"INSERT INTO dbo.tbl_kanban_task_history
                                (task_id, user_id, action, old_status, new_status)
                              VALUES (@p0, @p1, @p2, @p3, @p4)",
                            query.task_id, val.user_id, "Details updated",
                            query.status, query.status);
                        transaction.Commit();
                    }

                    return new KanbanTaskResponse
                    {
                        task_id = query.task_id,
                        title = query.title,
                        description = query.description,
                        status = query.status,
                        priority = query.priority,
                        created_by = query.created_by,
                        assigned_to = query.assigned_to,
                        assigned_to_name = assignedUser.user_name,
                        due_date = query.due_date,
                        created_date = query.created_date,
                        updated_date = query.updated_date,
                        message = "TASK UPDATED SUCCESSFULLY"
                    };
                }

                return new KanbanTaskResponse
                {
                    message = "TASK NOT FOUND"
                };
            }
            catch (Exception e)
            {
                return new KanbanTaskResponse
                {
                    message = e.Message
                };
            }
        }


        // ==========================================
        // PUT: api/Kanban/UpdateTaskStatus
        // Change Kanban column
        // ==========================================

        [HttpPut]
        [ActionName("UpdateTaskStatus")]
        public async Task<KanbanTaskResponse> UpdateTaskStatus(
            [FromBody] KanbanTaskStatusRequest val)
        {
            try
            {
                if (val == null ||
                    (val.status != "Todo" &&
                     val.status != "InProgress" &&
                     val.status != "Done"))
                {
                    return new KanbanTaskResponse
                    {
                        message = "INVALID TASK STATUS"
                    };
                }

                var query = await db_obj.tbl_kanban_task
                    .FirstOrDefaultAsync(a =>
                        a.task_id == val.task_id &&
                        (a.created_by == val.user_id ||
                         a.assigned_to == val.user_id));

                if (query != null)
                {
                    var previousStatus = query.status;
                    using (var transaction = db_obj.Database.BeginTransaction())
                    {
                        query.status = val.status;
                        query.updated_date = DateTime.Now;

                        await db_obj.SaveChangesAsync();

                        if (previousStatus != val.status)
                        {
                            await db_obj.Database.ExecuteSqlCommandAsync(
                                @"INSERT INTO dbo.tbl_kanban_task_history
                                    (task_id, user_id, action, old_status, new_status)
                                  VALUES (@p0, @p1, @p2, @p3, @p4)",
                                query.task_id, val.user_id, "Status changed",
                                previousStatus, val.status);
                        }

                        transaction.Commit();
                    }

                    return new KanbanTaskResponse
                    {
                        task_id = query.task_id,
                        title = query.title,
                        status = query.status,
                        message = "TASK STATUS UPDATED SUCCESSFULLY"
                    };
                }

                return new KanbanTaskResponse
                {
                    message = "TASK NOT FOUND"
                };
            }
            catch (Exception e)
            {
                return new KanbanTaskResponse
                {
                    message = e.Message
                };
            }
        }

        [HttpPut]
        [ActionName("UpdateTaskAssignee")]
        public async Task<KanbanTaskResponse> UpdateTaskAssignee(
            [FromBody] KanbanTaskAssigneeRequest val)
        {
            try
            {
                if (val == null || val.task_id <= 0 || val.assigned_to <= 0)
                {
                    return new KanbanTaskResponse
                    {
                        message = "INVALID TASK ASSIGNMENT"
                    };
                }

                var task = await db_obj.tbl_kanban_task.FirstOrDefaultAsync(a =>
                    a.task_id == val.task_id &&
                    a.created_by == val.user_id);

                if (task == null)
                {
                    return new KanbanTaskResponse
                    {
                        message = "TASK NOT FOUND"
                    };
                }

                var assignee = await db_obj.tbl_kanban_user.FirstOrDefaultAsync(a =>
                    a.user_id == val.assigned_to &&
                    a.status == "Active");

                if (assignee == null)
                {
                    return new KanbanTaskResponse
                    {
                        message = "ASSIGNEE NOT FOUND OR INACTIVE"
                    };
                }

                if (task.assigned_to != val.assigned_to)
                {
                    using (var transaction = db_obj.Database.BeginTransaction())
                    {
                        task.assigned_to = val.assigned_to;
                        task.updated_date = DateTime.Now;
                        await db_obj.SaveChangesAsync();
                        await db_obj.Database.ExecuteSqlCommandAsync(
                            @"INSERT INTO dbo.tbl_kanban_task_history
                                (task_id, user_id, action, old_status, new_status)
                              VALUES (@p0, @p1, @p2, @p3, @p4)",
                            task.task_id, val.user_id, "Reassigned",
                            task.status, task.status);
                        transaction.Commit();
                    }
                }

                return new KanbanTaskResponse
                {
                    task_id = task.task_id,
                    assigned_to = task.assigned_to,
                    assigned_to_name = assignee.user_name,
                    message = "TASK ASSIGNED SUCCESSFULLY"
                };
            }
            catch (Exception e)
            {
                return new KanbanTaskResponse
                {
                    message = e.Message
                };
            }
        }

        [HttpGet]
        [ActionName("GetTaskHistory")]
        public async Task<IHttpActionResult> GetTaskHistory(int taskId, int userId)
        {
            var taskExists = await db_obj.tbl_kanban_task.AnyAsync(a =>
                a.task_id == taskId &&
                (a.created_by == userId || a.assigned_to == userId));

            if (!taskExists)
            {
                return NotFound();
            }

            var history = await db_obj.Database.SqlQuery<KanbanTaskHistoryResponse>(
                @"SELECT h.history_id, h.task_id, h.action, h.old_status,
                         h.new_status, u.user_name, h.created_date
                  FROM dbo.tbl_kanban_task_history AS h
                  INNER JOIN dbo.tbl_kanban_user AS u ON u.user_id = h.user_id
                  WHERE h.task_id = @p0
                  ORDER BY h.created_date DESC, h.history_id DESC",
                taskId).ToListAsync();

            return Ok(history);
        }

        [HttpGet]
        [ActionName("GetTaskComments")]
        public async Task<IHttpActionResult> GetTaskComments(int taskId, int userId)
        {
            var taskExists = await db_obj.tbl_kanban_task.AnyAsync(a =>
                a.task_id == taskId &&
                (a.created_by == userId || a.assigned_to == userId));

            if (!taskExists)
            {
                return NotFound();
            }

            var comments = await db_obj.Database.SqlQuery<KanbanCommentResponse>(
                @"SELECT c.comment_id, c.task_id, c.user_id, u.user_name,
                         c.comment, c.created_date
                  FROM dbo.tbl_kanban_task_comment AS c
                  INNER JOIN dbo.tbl_kanban_user AS u ON u.user_id = c.user_id
                  WHERE c.task_id = @p0
                  ORDER BY c.created_date, c.comment_id",
                taskId).ToListAsync();

            return Ok(comments);
        }

        [HttpPost]
        [ActionName("AddTaskComment")]
        public async Task<IHttpActionResult> AddTaskComment(
            [FromBody] KanbanCommentRequest val)
        {
            if (val == null || string.IsNullOrWhiteSpace(val.comment))
            {
                return BadRequest("A comment is required.");
            }

            var comment = val.comment.Trim();
            if (comment.Length > 2000)
            {
                return BadRequest("Comments cannot exceed 2000 characters.");
            }

            var taskExists = await db_obj.tbl_kanban_task.AnyAsync(a =>
                a.task_id == val.task_id &&
                (a.created_by == val.user_id || a.assigned_to == val.user_id));
            var userExists = await db_obj.tbl_kanban_user.AnyAsync(a =>
                a.user_id == val.user_id && a.status == "Active");

            if (!taskExists || !userExists)
            {
                return NotFound();
            }

            var commentId = await db_obj.Database.SqlQuery<int>(
                @"INSERT INTO dbo.tbl_kanban_task_comment
                    (task_id, user_id, comment)
                  VALUES (@p0, @p1, @p2);
                  SELECT CAST(SCOPE_IDENTITY() AS INT);",
                val.task_id, val.user_id, comment).SingleAsync();

            var savedComment = await db_obj.Database.SqlQuery<KanbanCommentResponse>(
                @"SELECT c.comment_id, c.task_id, c.user_id, u.user_name,
                         c.comment, c.created_date
                  FROM dbo.tbl_kanban_task_comment AS c
                  INNER JOIN dbo.tbl_kanban_user AS u ON u.user_id = c.user_id
                  WHERE c.comment_id = @p0",
                commentId).SingleAsync();

            return Ok(savedComment);
        }


        // ==========================================
        // DELETE: api/Kanban/DeleteTask?taskId=1&userId=1
        // ==========================================

        [HttpDelete]
        [ActionName("DeleteTask")]
        public async Task<string> DeleteTask(
            int taskId, int userId)
        {
            try
            {
                var query = await db_obj.tbl_kanban_task
                    .FirstOrDefaultAsync(a =>
                        a.task_id == taskId &&
                        a.created_by == userId);

                if (query != null)
                {
                    db_obj.tbl_kanban_task.Remove(query);

                    await db_obj.SaveChangesAsync();

                    return "TASK DELETED SUCCESSFULLY";
                }

                return "TASK NOT FOUND";
            }
            catch (Exception e)
            {
                return e.Message;
            }
        }
    }
}
