import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-usuarios',
  standalone: false,
  styleUrl: '../../../../../styles/_component.css',
  templateUrl: './usuarios.html',
})
export class Usuarios implements OnInit {
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  usuarios: any[] = [];
  usuarioSelecionadoId: number | null = null;
  usuarioSelecionadoNome = '';

  novoUsuario = {
    name: '',
    document: '',
    password: '',
    profile: 'atendente',
  };

  mensagem = '';
  erro = '';
  salvando = false;
  excluindo = false;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  private extrairErro(err: any, padrao: string): string {
    const detalhe = Array.isArray(err?.error?.detail)
      ? err.error.detail.map((d: any) => `${d.loc?.join('.')} — ${d.msg}`).join(' | ')
      : err?.error?.detail;
    return detalhe || (typeof err?.error === 'string' ? err.error : '') || padrao;
  }

  private limparFormulario(): void {
    this.usuarioSelecionadoId = null;
    this.usuarioSelecionadoNome = '';
    this.novoUsuario = {
      name: '',
      document: '',
      password: '',
      profile: 'atendente',
    };
  }

  carregarUsuarios(): void {
    this.erro = '';
    const params = new HttpParams().set('limit', '50').set('skip', '0');

    this.http.get<any>(`${this.apiUrl}/users/`, { params }).subscribe({
      next: (dados) => {
        if (Array.isArray(dados)) {
          this.usuarios = [...dados];
        } else if (Array.isArray(dados?.items)) {
          this.usuarios = [...dados.items];
        } else if (Array.isArray(dados?.data)) {
          this.usuarios = [...dados.data];
        } else {
          this.usuarios = [];
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro GET /users/:', err);
        this.erro = this.extrairErro(err, `Erro ao carregar usuários (status ${err?.status || 'rede'}).`);
        this.cdr.detectChanges();
      },
    });
  }

  selecionarUsuario(usuario: any): void {
    this.mensagem = '';
    this.erro = '';
    this.usuarioSelecionadoId = Number(usuario.id);
    this.usuarioSelecionadoNome = usuario.name || '';
    this.novoUsuario = {
      name: usuario.name || '',
      document: usuario.document || '',
      password: '',
      profile: usuario.profile || 'atendente',
    };
    this.cdr.detectChanges();
  }

  cancelarEdicao(): void {
    this.mensagem = '';
    this.erro = '';
    this.limparFormulario();
    this.cdr.detectChanges();
  }

  salvarUsuario(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    if (this.usuarioSelecionadoId !== null) {
      this.atualizarUsuario(this.usuarioSelecionadoId);
      return;
    }

    const payload = {
      name: this.novoUsuario.name.trim(),
      document: this.novoUsuario.document.trim(),
      password: this.novoUsuario.password,
      profile: this.novoUsuario.profile,
    };

    this.http
      .post(`${this.apiUrl}/users/`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = 'Usuário cadastrado com sucesso!';
          this.limparFormulario();
          this.cdr.detectChanges();
          this.carregarUsuarios();
        },
        error: (err) => {
          console.error('Erro POST /users/:', err);
          this.erro = this.extrairErro(err, `Não foi possível cadastrar o usuário (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  private atualizarUsuario(id: number): void {
    const payload: any = {
      name: this.novoUsuario.name.trim(),
      document: this.novoUsuario.document.trim(),
      profile: this.novoUsuario.profile,
    };

    if (this.novoUsuario.password && this.novoUsuario.password.trim() !== '') {
      payload.password = this.novoUsuario.password;
    }

    this.http
      .patch(`${this.apiUrl}/users/${id}`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = `Usuário #${id} atualizado com sucesso!`;
          this.limparFormulario();
          this.cdr.detectChanges();
          this.carregarUsuarios();
        },
        error: (err) => {
          if (err?.status === 405) {
            this.salvando = true;
            this.http
              .put(`${this.apiUrl}/users/${id}`, payload)
              .pipe(
                finalize(() => {
                  this.salvando = false;
                  this.cdr.detectChanges();
                })
              )
              .subscribe({
                next: () => {
                  this.mensagem = `Usuário #${id} atualizado com sucesso!`;
                  this.limparFormulario();
                  this.cdr.detectChanges();
                  this.carregarUsuarios();
                },
                error: (putErr) => {
                  console.error(`Erro PUT /users/${id}:`, putErr);
                  this.erro = this.extrairErro(putErr, `Não foi possível atualizar o usuário #${id}.`);
                  this.cdr.detectChanges();
                },
              });
            return;
          }

          console.error(`Erro PATCH /users/${id}:`, err);
          this.erro = this.extrairErro(err, `Não foi possível atualizar o usuário #${id} (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  excluirUsuarioSelecionado(): void {
    if (this.usuarioSelecionadoId === null) return;

    const id = this.usuarioSelecionadoId;
    const nome = this.usuarioSelecionadoNome || `#${id}`;

    if (!confirm(`Deseja realmente excluir o usuário "${nome}" (#${id})?`)) {
      return;
    }

    this.mensagem = '';
    this.erro = '';
    this.excluindo = true;

    this.http
      .delete(`${this.apiUrl}/users/${id}`)
      .pipe(
        finalize(() => {
          this.excluindo = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.limparFormulario();
          this.mensagem = `Usuário "${nome}" excluído com sucesso!`;
          this.cdr.detectChanges();
          this.carregarUsuarios();
        },
        error: (err) => {
          console.error(`Erro DELETE /users/${id}:`, err);
          this.erro = this.extrairErro(err, `Não foi possível excluir o usuário #${id} (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }
}