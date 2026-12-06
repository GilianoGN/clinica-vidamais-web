import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-evolucao',
  standalone: false,
  styleUrl: '../../../../../styles/_atendimento.css',
  templateUrl: './evolucao.html',
})
export class Evolucao implements OnInit {
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  atendimentos: any[] = [];
  atendimentoSelecionadoId: number | null = null;

  novoAtendimento = {
    agenda_id: null as number | null,
    data_atendi: '',
    evolucao_clinica: '',
    diagnostico: '',
  };

  mensagem = '';
  erro = '';
  salvando = false;
  excluindo = false;

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const agendaParam = this.route.snapshot.queryParamMap.get('agendaId');
    if (agendaParam && !Number.isNaN(Number(agendaParam))) {
      this.novoAtendimento.agenda_id = Number(agendaParam);
      this.novoAtendimento.data_atendi = this.agoraLocalInput();
    }
    this.carregarAtendimentos();
  }

  private extrairErro(err: any, padrao: string): string {
    const detalhe = Array.isArray(err?.error?.detail)
      ? err.error.detail.map((d: any) => `${d.loc?.join('.')} — ${d.msg}`).join(' | ')
      : err?.error?.detail;
    return detalhe || (typeof err?.error === 'string' ? err.error : '') || padrao;
  }

  private agoraLocalInput(): string {
    const agora = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${agora.getFullYear()}-${pad(agora.getMonth() + 1)}-${pad(agora.getDate())}T${pad(agora.getHours())}:${pad(agora.getMinutes())}`;
  }

  private formatarDataHoraSemZ(valorInput: string): string {
    if (!valorInput) {
      const agora = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${agora.getFullYear()}-${pad(agora.getMonth() + 1)}-${pad(agora.getDate())}T${pad(agora.getHours())}:${pad(agora.getMinutes())}:00`;
    }
    const limpo = valorInput.replace(/Z$/i, '').replace(/\.\d+$/, '');
    return limpo.length === 16 ? `${limpo}:00` : limpo;
  }

  private paraInputDatetimeLocal(valorApi: string): string {
    if (!valorApi) return '';
    return valorApi.replace(/Z$/i, '').slice(0, 16);
  }

  private limparFormulario(): void {
    this.atendimentoSelecionadoId = null;
    this.novoAtendimento = {
      agenda_id: null,
      data_atendi: '',
      evolucao_clinica: '',
      diagnostico: '',
    };
  }

  carregarAtendimentos(): void {
    this.erro = '';
    const params = new HttpParams().set('limit', '50').set('skip', '0');

    this.http.get<any[]>(`${this.apiUrl}/atendimentos/`, { params }).subscribe({
      next: (dados) => {
        this.atendimentos = Array.isArray(dados) ? [...dados] : [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro GET /atendimentos/:', err);
        this.erro = this.extrairErro(err, `Erro ao carregar atendimentos (status ${err?.status || 'rede'}).`);
        this.cdr.detectChanges();
      },
    });
  }

  selecionarAtendimento(atendimento: any): void {
    this.mensagem = '';
    this.erro = '';
    this.atendimentoSelecionadoId = Number(atendimento.id);
    this.novoAtendimento = {
      agenda_id:
        atendimento.agenda_id !== null && atendimento.agenda_id !== undefined
          ? Number(atendimento.agenda_id)
          : null,
      data_atendi: this.paraInputDatetimeLocal(atendimento.data_atendi),
      evolucao_clinica: atendimento.evolucao_clinica || '',
      diagnostico: atendimento.diagnostico || '',
    };
    this.cdr.detectChanges();
  }

  cancelarEdicao(): void {
    this.mensagem = '';
    this.erro = '';
    this.limparFormulario();
    this.cdr.detectChanges();
  }

  irParaExames(): void {
    if (this.atendimentoSelecionadoId === null) return;
    this.router.navigate(['/atendimento/exames'], {
      queryParams: { atendimentoId: this.atendimentoSelecionadoId },
    });
  }

  irParaReceitas(): void {
    if (this.atendimentoSelecionadoId === null) return;
    this.router.navigate(['/atendimento/receitas'], {
      queryParams: { atendimentoId: this.atendimentoSelecionadoId },
    });
  }

  salvarAtendimento(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    if (this.atendimentoSelecionadoId !== null) {
      this.atualizarAtendimento(this.atendimentoSelecionadoId);
      return;
    }

    const payload = {
      agenda_id: Number(this.novoAtendimento.agenda_id),
      data_atendi: this.formatarDataHoraSemZ(this.novoAtendimento.data_atendi),
      evolucao_clinica: this.novoAtendimento.evolucao_clinica.trim(),
      diagnostico: this.novoAtendimento.diagnostico.trim(),
    };

    this.http
      .post(`${this.apiUrl}/atendimentos/`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = 'Evolução e atendimento registrados com sucesso!';
          this.limparFormulario();
          this.cdr.detectChanges();
          this.carregarAtendimentos();
        },
        error: (err) => {
          console.error('Erro POST /atendimentos/:', err);
          this.erro = this.extrairErro(err, `Não foi possível registrar o atendimento (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  private atualizarAtendimento(id: number): void {
    const original = this.atendimentos.find((a) => Number(a.id) === Number(id));
    const payload = {
      agenda_id: original ? Number(original.agenda_id) : Number(this.novoAtendimento.agenda_id),
      data_atendi: this.formatarDataHoraSemZ(this.novoAtendimento.data_atendi),
      evolucao_clinica: this.novoAtendimento.evolucao_clinica.trim(),
      diagnostico: this.novoAtendimento.diagnostico.trim(),
    };

    this.http
      .patch(`${this.apiUrl}/atendimentos/${id}`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = `Atendimento #${id} atualizado com sucesso!`;
          this.limparFormulario();
          this.cdr.detectChanges();
          this.carregarAtendimentos();
        },
        error: (err) => {
          if (err?.status === 405) {
            this.salvando = true;
            this.http
              .put(`${this.apiUrl}/atendimentos/${id}`, payload)
              .pipe(
                finalize(() => {
                  this.salvando = false;
                  this.cdr.detectChanges();
                })
              )
              .subscribe({
                next: () => {
                  this.mensagem = `Atendimento #${id} atualizado com sucesso!`;
                  this.limparFormulario();
                  this.cdr.detectChanges();
                  this.carregarAtendimentos();
                },
                error: (putErr) => {
                  console.error(`Erro PUT /atendimentos/${id}:`, putErr);
                  this.erro = this.extrairErro(putErr, `Não foi possível atualizar o atendimento #${id}.`);
                  this.cdr.detectChanges();
                },
              });
            return;
          }

          console.error(`Erro PATCH /atendimentos/${id}:`, err);
          this.erro = this.extrairErro(err, `Não foi possível atualizar o atendimento #${id} (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  excluirAtendimentoSelecionado(): void {
    if (this.atendimentoSelecionadoId === null) return;

    const id = this.atendimentoSelecionadoId;
    if (!confirm(`Deseja realmente excluir o atendimento #${id}?`)) {
      return;
    }

    this.mensagem = '';
    this.erro = '';
    this.excluindo = true;

    this.http
      .delete(`${this.apiUrl}/atendimentos/${id}`)
      .pipe(
        finalize(() => {
          this.excluindo = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.limparFormulario();
          this.mensagem = `Atendimento #${id} excluído com sucesso!`;
          this.cdr.detectChanges();
          this.carregarAtendimentos();
        },
        error: (err) => {
          console.error(`Erro DELETE /atendimentos/${id}:`, err);
          this.erro = this.extrairErro(err, `Não foi possível excluir o atendimento #${id} (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }
}