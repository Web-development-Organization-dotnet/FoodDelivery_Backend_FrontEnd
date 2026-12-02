using Microsoft.SqlServer.Dac;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Data.Entity.Core.EntityClient;
using System.Data.SqlClient;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Web.Http;

namespace FoodDelivery_Backend.Controllers
{
    public class DatabasebackupController : ApiController
    {
        [HttpPost]
        [ActionName("generate-bacpac")]
        public IHttpActionResult GenerateBacpac()
        {
            try
            {
                // STEP 1: Read Entity Framework connection string
                var entityConnectionString =
                    ConfigurationManager
                    .ConnectionStrings["Food_Delivery_DbEntities"]
                    ?.ConnectionString;

                if (string.IsNullOrWhiteSpace(entityConnectionString))
                {
                    return BadRequest(
                        "Entity Framework connection string not found.");
                }

                // STEP 2: Extract actual SQL Server connection string
                var entityBuilder =
                    new EntityConnectionStringBuilder(
                        entityConnectionString);

                var connectionString =
                    entityBuilder.ProviderConnectionString;

                if (string.IsNullOrWhiteSpace(connectionString))
                {
                    return BadRequest(
                        "SQL Server provider connection string not found.");
                }

                // STEP 3: Get database name
                var sqlBuilder =
                    new SqlConnectionStringBuilder(connectionString);

                var databaseName = sqlBuilder.InitialCatalog;

                if (string.IsNullOrWhiteSpace(databaseName))
                {
                    return BadRequest("Database name not found.");
                }

                // STEP 4: Read backup root folder
                // Get API project root directory
                var projectRoot = AppDomain.CurrentDomain.BaseDirectory;

                // Create DatabaseBackups folder inside API project
                var rootPath = Path.Combine(
                    projectRoot,
                    "DatabaseBackups"
                );

                if (string.IsNullOrWhiteSpace(rootPath))
                {
                    return BadRequest(
                        "Database backup path is not configured.");
                }

                // STEP 5: Create Year/Month/Day folder structure
                // Generate Year/Month/Day folder structure
                var now = DateTime.Now;

                var backupFolder = Path.Combine(
                    rootPath,
                    now.ToString("yyyy"),
                    now.ToString("MM"),
                    now.ToString("dd")
                );

                // Create directory if it does not exist
                if (!Directory.Exists(backupFolder))
                {
                    Directory.CreateDirectory(backupFolder);
                }

                // Generate BACPAC filename
                var fileName = string.Format(
                    "{0}_{1}.bacpac",
                    databaseName,
                    now.ToString("yyyyMMdd_HHmmss")
                );

                var filePath = Path.Combine(
                    backupFolder,
                    fileName
                );

                // STEP 7: Export database to BACPAC
                var dacServices =
                    new DacServices(connectionString);

                dacServices.ExportBacpac(
                    filePath,
                    databaseName
                );

                // STEP 8: Verify generated file
                if (!File.Exists(filePath))
                {
                    throw new Exception(
                        "BACPAC file was not generated.");
                }

                var fileInfo = new FileInfo(filePath);

                // STEP 9: Return response
                return Ok(new
                {
                    Success = true,
                    Message = "Database BACPAC generated successfully.",
                    DatabaseName = databaseName,
                    FileName = fileName,
                    FilePath = filePath,
                    FileSizeInMB = Math.Round(
                        fileInfo.Length / (1024.0 * 1024.0), 2),
                    GeneratedAt = DateTime.Now
                });
            }
            catch (Exception ex)
            {
                // Log exception in production
                return InternalServerError(ex);
            }
        }
    }
}