import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-exames',
  standalone: false,
  styleUrl: '../../../../../styles/_atendimento.css',
  templateUrl: './exames.html',
})
export class Exames implements OnInit {
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  exames: any[] = [];
  exameSelecionadoId: number | null = null;

  novoExame = {
    atendi_id: null as number | null,
    nome_exame: '',
    resultado: 'Aguardando resultado',
    valor_exame: 0,
    status: 'Solicitado',
  };

  mensagem = '';
  erro = '';
  salvando = false;
  excluindo = false;

constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const atendiParam = this.route.snapshot.queryParamMap.get('atendimentoId');
    if (atendiParam && !Number.isNaN(Number(atendiParam))) {
      this.novoExame.atendi_id = Number(atendiParam);
    }
    this.carregarExames();
  }

  private extrairErro(err: any, padrao: string): string {
    const detalhe = Array.isArray(err?.error?.detail)
      ? err.error.detail.map((d: any) => `${d.loc?.join('.')} — ${d.msg}`).join(' | ')
      : err?.error?.detail;
    return detalhe || (typeof err?.error === 'string' ? err.error : '') || padrao;
  }

  private limparFormulario(): void {
    this.exameSelecionadoId = null;
    this.novoExame = {
      atendi_id: null,
      nome_exame: '',
      resultado: 'Aguardando resultado',
      valor_exame: 0,
      status: 'Solicitado',
    };
  }

  carregarExames(): void {
    this.erro = '';
    const params = new HttpParams().set('limit', '50').set('skip', '0');

    this.http.get<any[]>(`${this.apiUrl}/exames/`, { params }).subscribe({
      next: (dados) => {
        this.exames = Array.isArray(dados) ? [...dados] : [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro GET /exames/:', err);
        this.erro = this.extrairErro(err, `Erro ao carregar exames (status ${err?.status || 'rede'}).`);
        this.cdr.detectChanges();
      },
    });
  }

  selecionarExame(exame: any): void {
    this.mensagem = '';
    this.erro = '';
    this.exameSelecionadoId = Number(exame.id);
    this.novoExame = {
      atendi_id: exame.atendi_id !== null && exame.atendi_id !== undefined ? Number(exame.atendi_id) : null,
      nome_exame: exame.nome_exame || '',
      resultado: exame.resultado || '',
      valor_exame: Number(exame.valor_exame ?? 0),
      status: exame.status || 'Solicitado',
    };
    this.cdr.detectChanges();
  }

  cancelarEdicao(): void {
    this.mensagem = '';
    this.erro = '';
    this.limparFormulario();
    this.cdr.detectChanges();
  }

  salvarExame(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    if (this.exameSelecionadoId !== null) {
      this.atualizarExame(this.exameSelecionadoId);
      return;
    }

    const payload = {
      atendi_id: Number(this.novoExame.atendi_id),
      nome_exame: this.novoExame.nome_exame.trim(),
      resultado: this.novoExame.resultado.trim() || 'Aguardando resultado',
      valor_exame: Number(this.novoExame.valor_exame),
      status: this.novoExame.status,
    };

    this.http
      .post(`${this.apiUrl}/exames/`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = 'Exame solicitado/registrado com sucesso!';
          this.limparFormulario();
          this.cdr.detectChanges();
          this.carregarExames();
        },
        error: (err) => {
          console.error('Erro POST /exames/:', err);
          this.erro = this.extrairErro(err, `Não foi possível salvar o exame (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  private atualizarExame(id: number): void {
    const original = this.exames.find((e) => Number(e.id) === Number(id));
    const payload = {
      atendi_id: original ? Number(original.atendi_id) : Number(this.novoExame.atendi_id),
      nome_exame: this.novoExame.nome_exame.trim(),
      resultado: this.novoExame.resultado.trim() || 'Aguardando resultado',
      valor_exame: Number(this.novoExame.valor_exame),
      status: this.novoExame.status,
    };

    this.http
      .patch(`${this.apiUrl}/exames/${id}`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = `Exame #${id} atualizado com sucesso!`;
          this.limparFormulario();
          this.cdr.detectChanges();
          this.carregarExames();
        },
        error: (err) => {
          if (err?.status === 405) {
            this.salvando = true;
            this.http
              .put(`${this.apiUrl}/exames/${id}`, payload)
              .pipe(
                finalize(() => {
                  this.salvando = false;
                  this.cdr.detectChanges();
                })
              )
              .subscribe({
                next: () => {
                  this.mensagem = `Exame #${id} atualizado com sucesso!`;
                  this.limparFormulario();
                  this.cdr.detectChanges();
                  this.carregarExames();
                },
                error: (putErr) => {
                  console.error(`Erro PUT /exames/${id}:`, putErr);
                  this.erro = this.extrairErro(putErr, `Não foi possível atualizar o exame #${id}.`);
                  this.cdr.detectChanges();
                },
              });
            return;
          }

          console.error(`Erro PATCH /exames/${id}:`, err);
          this.erro = this.extrairErro(err, `Não foi possível atualizar o exame #${id} (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  excluirExameSelecionado(): void {
    if (this.exameSelecionadoId === null) return;

    const id = this.exameSelecionadoId;
    if (!confirm(`Deseja realmente excluir o exame #${id}?`)) {
      return;
    }

    this.mensagem = '';
    this.erro = '';
    this.excluindo = true;

    this.http
      .delete(`${this.apiUrl}/exames/${id}`)
      .pipe(
        finalize(() => {
          this.excluindo = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.limparFormulario();
          this.mensagem = `Exame #${id} excluído com sucesso!`;
          this.cdr.detectChanges();
          this.carregarExames();
        },
        error: (err) => {
          console.error(`Erro DELETE /exames/${id}:`, err);
          this.erro = this.extrairErro(err, `Não foi possível excluir o exame #${id} (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }
}