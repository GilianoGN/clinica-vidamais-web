import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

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
    name: '',
    document: '',
    password: '',
    profile: 'atendente'
  };

  mensagem = '';
  erro = '';
  salvando = false;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  carregarUsuarios(): void {
    this.erro = '';
    const params = new HttpParams()
      .set('limit', '50')
      .set('skip', '0');

    this.http.get<any>(`${this.apiUrl}/users/`, { params }).subscribe({
      next: (dados) => {
        if (Array.isArray(dados)) {
          this.usuarios = dados;
        } else if (Array.isArray(dados?.items)) {
          this.usuarios = dados.items;
        } else if (Array.isArray(dados?.data)) {
          this.usuarios = dados.data;
        } else {
          this.usuarios = [];
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro GET /users/:', err);
        const detalhe = Array.isArray(err?.error?.detail)
        ? err.error.detail.map((d: any) => `${d.loc?.join('.')} — ${d.msg}`).join(' | ')
        : err?.error?.detail;
        this.erro = err?.error?.detail || `Erro ao carregar usuários (status ${err?.status || 'rede'}).`;
        this.cdr.detectChanges();
      }
    });
  }

  salvarUsuario(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    this.http
      .post(`${this.apiUrl}/users/`, this.novoUsuario)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = 'Usuário cadastrado com sucesso!';
          this.novoUsuario = { name: '', document: '', password: '', profile: 'atendente' };
          this.cdr.detectChanges();
          this.carregarUsuarios();
        },
      error: (err) => {
        console.error('Erro Post /users/:', err);
        this.erro =
          err?.error?.detail ||
          (typeof err?.error === 'string' ? err.error : '') ||
          `Não foi possível cadastrar o usuário (status ${err?.status || 'rede'}).`;
        this.cdr.detectChanges();
      }
    });
  }
}