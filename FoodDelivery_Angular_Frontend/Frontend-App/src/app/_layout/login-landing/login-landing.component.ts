import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login-landing',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './login-landing.component.html',
  styleUrl: './login-landing.component.css'
})
export class LoginLandingComponent {
  backupInProgress = false;
  backupMessage = '';
  backupError = '';

  constructor(private http: HttpClient) { }

  createDatabaseBackup(): void {
    this.backupInProgress = true;
    this.backupMessage = '';
    this.backupError = '';

    this.http.post('https://localhost:44369/api/Databasebackup/generate-bacpac', null, { responseType: 'text' }).subscribe({
      next: (response) => {
        this.backupMessage = response || 'Database backup completed successfully.';
        this.backupInProgress = false;
      },
      error: (error: HttpErrorResponse) => {
        this.backupError = typeof error.error === 'string' && error.error.trim()
          ? error.error
          : 'Database backup failed. Please try again.';
        this.backupInProgress = false;
      }
    });
  }
}
