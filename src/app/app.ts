import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './auth/auth.service';
import { ServerInfoService } from './server-info.service';
import {
  API_ENVIRONMENTS,
  DEFAULT_API_ENVIRONMENT,
  getCurrentApiEnvironment,
  storeApiEnvironment,
} from './config/api-environments';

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

  readonly environments = API_ENVIRONMENTS;
  readonly apiEnvironment = getCurrentApiEnvironment();
  /** Highlight the bar when talking to something other than the build default (like Journal's SessionBar). */
  readonly isNonDefaultEnvironment = this.apiEnvironment.id !== DEFAULT_API_ENVIRONMENT.id;
  readonly apiHost = new URL(this.apiEnvironment.apiBaseUrl).host;

  onEnvironmentChange(event: Event): void {
    const nextId = (event.target as HTMLSelectElement).value;
    if (!nextId || nextId === this.apiEnvironment.id) {
      return;
    }
    if (!storeApiEnvironment(nextId)) {
      return;
    }
    // Apollo client and HTTP URLs are created at bootstrap, so a reload is the simplest way to switch.
    window.location.reload();
  }

  async logout() {
    await this.authService.signOut();
  }
}
