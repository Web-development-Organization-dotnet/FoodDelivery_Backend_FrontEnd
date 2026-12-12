
using System;

namespace FoodDelivery_Backend.Models
{
    public class KanbanTaskRequest
    {
        public int user_id { get; set; }

        public int assigned_to { get; set; }

        public string title { get; set; }

        public string description { get; set; }

        public string priority { get; set; }

        public DateTime? due_date { get; set; }
    }

    public class KanbanTaskStatusRequest
    {
        public int user_id { get; set; }

        public int task_id { get; set; }

        public string status { get; set; }
    }

    public class KanbanTaskAssigneeRequest
    {
        public int user_id { get; set; }

        public int task_id { get; set; }

        public int assigned_to { get; set; }
    }

    public class KanbanCommentRequest
    {
        public int user_id { get; set; }

        public int task_id { get; set; }

        public string comment { get; set; }
    }
}
