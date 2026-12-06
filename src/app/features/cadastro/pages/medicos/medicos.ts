import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-medicos',
  standalone: false,
  styleUrl: '../../../../../styles/_component.css',
  templateUrl: './medicos.html',
})
export class Medicos implements OnInit {
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  medicos: any[] = [];
  medicoSelecionadoId: number | null = null;
  medicoSelecionadoNome = '';

  novoMedico = {
    nome: '',
    crm: '',
    especialidade: '',
    disponivel: true,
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
    this.carregarMedicos();
  }

  private extrairErro(err: any, padrao: string): string {
    const detalhe = Array.isArray(err?.error?.detail)
      ? err.error.detail.map((d: any) => `${d.loc?.join('.')} — ${d.msg}`).join(' | ')
      : err?.error?.detail;
    return detalhe || (typeof err?.error === 'string' ? err.error : '') || padrao;
  }

  private limparFormulario(): void {
    this.medicoSelecionadoId = null;
    this.medicoSelecionadoNome = '';
    this.novoMedico = {
      nome: '',
      crm: '',
      especialidade: '',
      disponivel: true,
    };
  }

  carregarMedicos(): void {
    this.erro = '';
    const params = new HttpParams().set('limit', '50').set('skip', '0');

    this.http.get<any[]>(`${this.apiUrl}/medicos/`, { params }).subscribe({
      next: (dados) => {
        this.medicos = Array.isArray(dados) ? [...dados] : [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro GET /medicos/:', err);
        this.erro = this.extrairErro(err, `Erro ao carregar médicos (status ${err?.status || 'rede'}).`);
        this.cdr.detectChanges();
      },
    });
  }

  selecionarMedico(medico: any): void {
    this.mensagem = '';
    this.erro = '';
    this.medicoSelecionadoId = Number(medico.id);
    this.medicoSelecionadoNome = medico.nome || '';
    this.novoMedico = {
      nome: medico.nome || '',
      crm: medico.crm || '',
      especialidade: medico.especialidade || '',
      disponivel: Boolean(medico.disponivel),
    };
    this.cdr.detectChanges();
  }

  cancelarEdicao(): void {
    this.mensagem = '';
    this.erro = '';
    this.limparFormulario();
    this.cdr.detectChanges();
  }

  salvarMedico(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    if (this.medicoSelecionadoId !== null) {
      this.atualizarMedico(this.medicoSelecionadoId);
      return;
    }

    const payload = {
      nome: this.novoMedico.nome.trim(),
      crm: this.novoMedico.crm.trim(),
      especialidade: this.novoMedico.especialidade.trim(),
      disponivel: Boolean(this.novoMedico.disponivel),
    };

    this.http
      .post(`${this.apiUrl}/medicos/`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = 'Médico cadastrado com sucesso!';
          this.limparFormulario();
          this.cdr.detectChanges();
          this.carregarMedicos();
        },
        error: (err) => {
          console.error('Erro POST /medicos/:', err);
          this.erro = this.extrairErro(err, `Não foi possível cadastrar o médico (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  private atualizarMedico(id: number): void {
    const payload = {
      nome: this.novoMedico.nome.trim(),
      crm: this.novoMedico.crm.trim(),
      especialidade: this.novoMedico.especialidade.trim(),
      disponivel: Boolean(this.novoMedico.disponivel),
    };

    this.http
      .patch(`${this.apiUrl}/medicos/${id}`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = `Médico #${id} atualizado com sucesso!`;
          this.limparFormulario();
          this.cdr.detectChanges();
          this.carregarMedicos();
        },
        error: (err) => {
          if (err?.status === 405) {
            this.salvando = true;
            this.http
              .put(`${this.apiUrl}/medicos/${id}`, payload)
              .pipe(
                finalize(() => {
                  this.salvando = false;
                  this.cdr.detectChanges();
                })
              )
              .subscribe({
                next: () => {
                  this.mensagem = `Médico #${id} atualizado com sucesso!`;
                  this.limparFormulario();
                  this.cdr.detectChanges();
                  this.carregarMedicos();
                },
                error: (putErr) => {
                  console.error(`Erro PUT /medicos/${id}:`, putErr);
                  this.erro = this.extrairErro(putErr, `Não foi possível atualizar o médico #${id}.`);
                  this.cdr.detectChanges();
                },
              });
            return;
          }

          console.error(`Erro PATCH /medicos/${id}:`, err);
          this.erro = this.extrairErro(err, `Não foi possível atualizar o médico #${id} (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  excluirMedicoSelecionado(): void {
    if (this.medicoSelecionadoId === null) return;

    const id = this.medicoSelecionadoId;
    const nome = this.medicoSelecionadoNome || `#${id}`;

    if (!confirm(`Deseja realmente excluir o médico "${nome}" (#${id})?`)) {
      return;
    }

    this.mensagem = '';
    this.erro = '';
    this.excluindo = true;

    this.http
      .delete(`${this.apiUrl}/medicos/${id}`)
      .pipe(
        finalize(() => {
          this.excluindo = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.limparFormulario();
          this.mensagem = `Médico "${nome}" excluído com sucesso!`;
          this.cdr.detectChanges();
          this.carregarMedicos();
        },
        error: (err) => {
          console.error(`Erro DELETE /medicos/${id}:`, err);
          this.erro = this.extrairErro(err, `Não foi possível excluir o médico #${id} (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }
}