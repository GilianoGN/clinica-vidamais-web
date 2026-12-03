import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';

@Component({
    selector: 'app-login',
    standalone: false,
    templateUrl: './login.html',
    styleUrls: ['./login.css']
})

export class LoginComponent {
    username = '';
    password = '';
    erro = '';
    carregando = false;

    constructor(private auth: AuthService, private router: Router) {}

    onLogin(): void {
        this.erro = '';
        this.carregando = true;
        this.auth.login(this.username, this.password).subscribe({
            next: () => this.router.navigate(['/agendamento/novo']),
            error: (err) => {
                this.erro = err?.error?.detail || 'Usuário ou senha inválidos.';
                this.carregando = false;
            }
        });
    }

    onVoltar(): void{
        this.router.navigate(['/']);
    }
}