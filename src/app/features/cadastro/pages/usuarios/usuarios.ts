import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-usuarios',
  standalone: false,
  styleUrl: '../../../../../styles/_component.css',
  templateUrl: './usuarios.html',
})
export class Usuarios implements OnInit{
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  usuarios: any[] = [];
  novoUsuario = {
    username: '',
    password: '',
    profile: 'atendente'
  };

  mensagem = '';
  erro = '';
  salvando = false;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  carregarUsuarios(): void {
    this.erro = '';
    this.http.get<any[]>(`${this.apiUrl}/users/`).subscribe({
      next: (dados) => (this.usuarios = dados),
      error: (err) => (this.erro = err?.error?.detail || 'Erro ao carregar usuários.')
    });
  }

  salvarUsuario(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    this.http.post(`${this.apiUrl}/users/`, this.novoUsuario).subscribe({
      next: () => {
        this.mensagem = 'Usuário cadastrado com sucesso!';
        this.novoUsuario = { username: '', password: '', profile: 'atendente' };
        this.salvando = false;
        this.carregarUsuarios();
      },
      error: (err) => {
        this.erro = err?.error?.detail || 'Não foi possível cadastrar o usuário.';
        this.salvando = false;
      }
    });
  }
}