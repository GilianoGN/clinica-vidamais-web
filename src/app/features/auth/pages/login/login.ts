import { Component, ChangeDetectorRef } from '@angular/core';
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

    constructor(
        private auth: AuthService,
        private router: Router,
        private cdr: ChangeDetectorRef
    ) {}

    onLogin(): void {
        this.erro = '';
        this.carregando = true;

        this.auth.login(this.username, this.password).subscribe({
            next: () => {
                this.carregando = false;
                this.router.navigate(['/agendamento/novo']).then(() => {
                    this.cdr.detectChanges();
                });
            },
            error: (err) => {
                this.carregando = false;
                this.erro = err?.error?.detail || 'Usuário ou senha inválidos.';
                this.cdr.detectChanges();
            }
        });
    }

    onVoltar(): void{
        this.router.navigate(['/']);
    }
}