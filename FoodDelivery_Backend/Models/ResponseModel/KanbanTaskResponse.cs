
using System;

namespace FoodDelivery_Backend.Models.ResponseModel
{
    public class KanbanTaskResponse
    {
        public int task_id { get; set; }

        public string title { get; set; }

        public string description { get; set; }

        public string status { get; set; }

        public string priority { get; set; }

        public int created_by { get; set; }

        public int assigned_to { get; set; }

        public string created_by_name { get; set; }

        public string assigned_to_name { get; set; }

        public DateTime? due_date { get; set; }

        public DateTime created_date { get; set; }

        public DateTime? updated_date { get; set; }

        public string message { get; set; }
    }

    public class KanbanUserResponse
    {
        public int user_id { get; set; }

        public string user_name { get; set; }

        public string email { get; set; }

        public string status { get; set; }

        public string message { get; set; }
    }

    public class KanbanTaskHistoryResponse
    {
        public int history_id { get; set; }

        public int task_id { get; set; }

        public string action { get; set; }

        public string old_status { get; set; }

        public string new_status { get; set; }

        public string user_name { get; set; }

        public DateTime created_date { get; set; }
    }

    public class KanbanCommentResponse
    {
        public int comment_id { get; set; }

        public int task_id { get; set; }

        public int user_id { get; set; }

        public string user_name { get; set; }

        public string comment { get; set; }

        public DateTime created_date { get; set; }
    }
}
