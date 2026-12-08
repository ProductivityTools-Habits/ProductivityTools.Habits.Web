import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './auth/auth.service';
import { SessionBar } from './session-bar/session-bar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, CommonModule, SessionBar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'ProductivityTools.Habits.Web';
  authService = inject(AuthService);

  async logout() {
    await this.authService.signOut();
  }
}
