import { Injectable, signal } from '@angular/core';

export type ApiStatusType = 'pending' | 'success' | 'error' | 'info';

export interface ApiStatusEntry {
  id: number;
  type: ApiStatusType;
  message: string;
  timestamp: Date;
  durationMs?: number;
}

/**
 * Tracks the last API call (and a short history) for the session bar,
 * like statusService in Journal.Web.
 */
@Injectable({ providedIn: 'root' })
export class ApiStatusService {
  private nextId = 1;
  private readonly maxHistory = 50;

  readonly current = signal<ApiStatusEntry | null>(null);
  readonly history = signal<ApiStatusEntry[]>([]);

  /** Marks the start of an operation; returns a function that finishes it. */
  start(message: string): (error?: unknown) => void {
    const entry = this.push('pending', message);
    const startedAt = Date.now();
    return (error?: unknown) => {
      const durationMs = Date.now() - startedAt;
      if (error) {
        const detail = error instanceof Error ? error.message : String(error);
        this.push('error', `${message} failed: ${detail}`, durationMs);
      } else {
        this.push('success', message, durationMs);
      }
      // Drop the pending entry from history; the final one replaces it.
      this.history.update(h => h.filter(e => e.id !== entry.id));
    };
  }

  info(message: string): void {
    this.push('info', message);
  }

  error(message: string): void {
    this.push('error', message);
  }

  clearHistory(): void {
    this.history.set([]);
  }

  private push(type: ApiStatusType, message: string, durationMs?: number): ApiStatusEntry {
    const entry: ApiStatusEntry = { id: this.nextId++, type, message, timestamp: new Date(), durationMs };
    this.current.set(entry);
    this.history.update(h => [entry, ...h].slice(0, this.maxHistory));
    return entry;
  }
}
