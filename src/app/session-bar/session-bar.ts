import { Component, HostListener, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth/auth.service';
import { ServerInfoService } from '../server-info.service';
import { ApiStatusService, ApiStatusEntry } from './api-status.service';
import {
  API_ENVIRONMENTS,
  DEFAULT_API_ENVIRONMENT,
  getCurrentApiEnvironment,
  storeApiEnvironment,
} from '../config/api-environments';

/**
 * Thin status strip above the main header — port of Journal.Web's SessionBar:
 * environment selector, API server chip, session e-mail, last API call status, token refresh.
 */
@Component({
  selector: 'app-session-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './session-bar.html',
  styleUrl: './session-bar.css'
})
export class SessionBar {
  authService = inject(AuthService);
  serverInfo = inject(ServerInfoService);
  apiStatus = inject(ApiStatusService);

  readonly environments = API_ENVIRONMENTS;
  readonly apiEnvironment = getCurrentApiEnvironment();
  readonly isNonDefaultEnvironment = this.apiEnvironment.id !== DEFAULT_API_ENVIRONMENT.id;

  readonly isOnline = signal(typeof navigator === 'undefined' ? true : navigator.onLine);
  readonly isRefreshing = signal(false);
  readonly historyOpen = signal(false);

  @HostListener('window:online') onOnline() { this.isOnline.set(true); }
  @HostListener('window:offline') onOffline() { this.isOnline.set(false); }

  onEnvironmentChange(event: Event): void {
    const nextId = (event.target as HTMLSelectElement).value;
    if (!nextId || !storeApiEnvironment(nextId)) {
      return;
    }
    // Apollo client and HTTP URLs are created at bootstrap, so a reload is the simplest way to switch.
    window.location.reload();
  }

  async refreshToken(): Promise<void> {
    if (this.isRefreshing()) {
      return;
    }
    this.isRefreshing.set(true);
    this.apiStatus.info('Forced token refresh requested');
    try {
      await this.authService.refreshToken();
      this.apiStatus.info('Token refreshed successfully');
    } catch (err) {
      console.error('Failed to refresh token', err);
      this.apiStatus.error('Token refresh failed');
    } finally {
      this.isRefreshing.set(false);
    }
  }

  statusText(entry: ApiStatusEntry | null): string {
    if (!entry) {
      return 'Ready';
    }
    const dur = entry.durationMs != null ? ` (${entry.durationMs}ms)` : '';
    return `[${this.time(entry.timestamp)}] ${entry.message}${dur}`;
  }

  time(d: Date): string {
    return d.toTimeString().slice(0, 8);
  }

  dateTime(d: Date | null): string {
    if (!d) {
      return 'pending...';
    }
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${this.time(d)}`;
  }
}
