import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';
import { environment } from '../environments/environment';

/** Reads diagnostics from the API (which home server is behind the public URL). */
@Injectable({ providedIn: 'root' })
export class ServerInfoService {
  private http = inject(HttpClient);

  /** Hostname of the API server, or null when it cannot be reached. Cached for the session. */
  readonly serverName$: Observable<string | null> = this.http
    .get<{ serverName: string }>(`${environment.apiBaseUrl}/debug/servername`)
    .pipe(
      map(r => r?.serverName ?? null),
      catchError(() => of(null)),
      shareReplay(1)
    );
}
