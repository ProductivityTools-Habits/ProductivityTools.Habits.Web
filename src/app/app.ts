import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './auth/auth.service';
import { ServerInfoService } from './server-info.service';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'ProductivityTools.Habits.Web';
  authService = inject(AuthService);
  serverInfo = inject(ServerInfoService);
  apiHost = new URL(environment.apiBaseUrl).host;

  async logout() {
    await this.authService.signOut();
  }
}
