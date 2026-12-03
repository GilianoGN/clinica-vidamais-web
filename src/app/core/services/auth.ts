import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';

export interface LoginResponse {
    access_token: string;
    token_type?: string;
}

@Injectable({ providedIn: 'root'})
export class AuthService {
    private readonly API_URL = 'https://clinica-vidamais-api.onrender.com';
    private readonly TOKEN_KEY = 'vidamais_jwt';

    constructor(private http: HttpClient, private router: Router) {}

    login(username: string, password: string){
        return this.http
            .post<LoginResponse>(`${this.API_URL}/auth/login`,  { username, password })
            .pipe(tap((res) => localStorage.setItem(this.TOKEN_KEY, res.access_token)));
    }

    logout(): void {
        localStorage.removeItem(this.TOKEN_KEY);
        this.router.navigate(['/']);
    }

    getToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    isAuthenticated(): boolean {
        return !!this.getToken();
    }

    getUserProfile(): string {
        const token = this.getToken();
        if (!token) return "";
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.profile || '';
        } catch {
            return '';
        }
    }
}