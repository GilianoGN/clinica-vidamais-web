import { Component, signal } from '@angular/core';
import { AuthService } from './core/services/auth';

@Component({
  selector: 'app-root',
  standalone: false,
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('clinica-vidamais-web');

  constructor(public authService: AuthService) {}
}