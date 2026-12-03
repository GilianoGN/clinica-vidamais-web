import { Component } from '@angular/core';
import { AuthService } from '../../../core/services/auth'

@Component({
  selector: 'app-topbar',
  standalone: false,
  styleUrl: './topbar.css',
  templateUrl: './topbar.html',
})
export class Topbar {
  constructor(public auth: AuthService) {}
}
