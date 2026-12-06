import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-novo-agendamento',
  standalone: false,
  styleUrl: '../../../../../styles/_agendamento.css',
  templateUrl: './novo-agendamento.html',
})
export class NovoAgendamento implements OnInit {
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  pacientes: any[] = [];
  medicos: any[] = [];
  agendas: any[] = [];

  agendamentoSelecionadoId: number | null = null;

  novoAgendamento = {
    data_hora: '',
    paciente_id: null as number | null,
    medico_id: null as number | null,
    tipo_atendi: 'Normal',
    status: 'Agendada',
    valor_consulta: 150,
    pago: false,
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
    this.carregarAuxiliares();
    this.carregarAgendas();
  }

  private extrairErro(err: any, padrao: string): string {
    const detalhe = Array.isArray(err?.error?.detail)
      ? err.error.detail.map((d: any) => `${d.loc?.join('.')} — ${d.msg}`).join(' | ')
      : err?.error?.detail;
    return detalhe || (typeof err?.error === 'string' ? err.error : '') || padrao;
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
    this.agendamentoSelecionadoId = null;
    this.novoAgendamento = {
      data_hora: '',
      paciente_id: null,
      medico_id: null,
      tipo_atendi: 'Normal',
      status: 'Agendada',
      valor_consulta: 150,
      pago: false,
    };
  }

  private carregarAuxiliares(): void {
    const params = new HttpParams().set('limit', '50').set('skip', '0');

    this.http.get<any[]>(`${this.apiUrl}/pacientes/`, { params }).subscribe({
      next: (dados) => {
        this.pacientes = Array.isArray(dados) ? [...dados] : [];
        this.cdr.detectChanges();
      },
      error: () => {},
    });

    this.http.get<any[]>(`${this.apiUrl}/medicos/`, { params }).subscribe({
      next: (dados) => {
        this.medicos = Array.isArray(dados) ? [...dados] : [];
        this.cdr.detectChanges();
      },
      error: () => {},
    });
  }

  carregarAgendas(): void {
    this.erro = '';
    const params = new HttpParams().set('limit', '50').set('skip', '0');

    this.http.get<any[]>(`${this.apiUrl}/agendas/`, { params }).subscribe({
      next: (dados) => {
        this.agendas = Array.isArray(dados) ? [...dados] : [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro GET /agendas/:', err);
        this.erro = this.extrairErro(err, `Erro ao carregar agendas (status ${err?.status || 'rede'}).`);
        this.cdr.detectChanges();
      },
    });
  }

  selecionarAgendamento(agenda: any): void {
    this.mensagem = '';
    this.erro = '';
    this.agendamentoSelecionadoId = Number(agenda.id);
    this.novoAgendamento = {
      data_hora: this.paraInputDatetimeLocal(agenda.data_hora),
      paciente_id: agenda.paciente_id !== null && agenda.paciente_id !== undefined ? Number(agenda.paciente_id) : null,
      medico_id: agenda.medico_id !== null && agenda.medico_id !== undefined ? Number(agenda.medico_id) : null,
      tipo_atendi: agenda.tipo_atendi || 'Normal',
      status: agenda.status || 'Agendada',
      valor_consulta: Number(agenda.valor_consulta ?? 150),
      pago: Boolean(agenda.pago),
    };
    this.cdr.detectChanges();
  }

  cancelarEdicao(): void {
    this.mensagem = '';
    this.erro = '';
    this.limparFormulario();
    this.cdr.detectChanges();
  }

  salvarAgendamento(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    if (this.agendamentoSelecionadoId !== null) {
      this.atualizarAgendamento(this.agendamentoSelecionadoId);
      return;
    }

    const payload = {
      data_hora: this.formatarDataHoraSemZ(this.novoAgendamento.data_hora),
      paciente_id: Number(this.novoAgendamento.paciente_id),
      medico_id: Number(this.novoAgendamento.medico_id),
      tipo_atendi: this.novoAgendamento.tipo_atendi,
      status: this.novoAgendamento.status,
      valor_consulta: Number(this.novoAgendamento.valor_consulta),
      pago: Boolean(this.novoAgendamento.pago),
    };

    this.http
      .post(`${this.apiUrl}/agendas/`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = 'Agendamento criado com sucesso!';
          this.limparFormulario();
          this.cdr.detectChanges();
          this.carregarAgendas();
        },
        error: (err) => {
          console.error('Erro POST /agendas/:', err);
          this.erro = this.extrairErro(err, `Não foi possível criar o agendamento (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  private atualizarAgendamento(id: number): void {
    const payload = {
      data_hora: this.formatarDataHoraSemZ(this.novoAgendamento.data_hora),
/*      paciente_id: Number(this.novoAgendamento.paciente_id),
      medico_id: Number(this.novoAgendamento.medico_id),
      tipo_atendi: this.novoAgendamento.tipo_atendi, */
      status: this.novoAgendamento.status,
      valor_consulta: Number(this.novoAgendamento.valor_consulta),
      pago: Boolean(this.novoAgendamento.pago),
    };

    this.http
      .patch(`${this.apiUrl}/agendas/${id}`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = `Agendamento #${id} atualizado com sucesso!`;
          this.limparFormulario();
          this.cdr.detectChanges();
          this.carregarAgendas();
        },
        error: (err) => {
          if (err?.status === 405) {
            this.salvando = true;
            this.http
              .put(`${this.apiUrl}/agendas/${id}`, payload)
              .pipe(
                finalize(() => {
                  this.salvando = false;
                  this.cdr.detectChanges();
                })
              )
              .subscribe({
                next: () => {
                  this.mensagem = `Agendamento #${id} atualizado com sucesso!`;
                  this.limparFormulario();
                  this.cdr.detectChanges();
                  this.carregarAgendas();
                },
                error: (putErr) => {
                  console.error(`Erro PUT /agendas/${id}:`, putErr);
                  this.erro = this.extrairErro(putErr, `Não foi possível atualizar o agendamento #${id}.`);
                  this.cdr.detectChanges();
                },
              });
            return;
          }

          console.error(`Erro PATCH /agendas/${id}:`, err);
          this.erro = this.extrairErro(err, `Não foi possível atualizar o agendamento #${id} (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  excluirAgendamentoSelecionado(): void {
    if (this.agendamentoSelecionadoId === null) return;

    const id = this.agendamentoSelecionadoId;
    if (!confirm(`Deseja realmente excluir o agendamento #${id}?`)) {
      return;
    }

    this.mensagem = '';
    this.erro = '';
    this.excluindo = true;

    this.http
      .delete(`${this.apiUrl}/agendas/${id}`)
      .pipe(
        finalize(() => {
          this.excluindo = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.limparFormulario();
          this.mensagem = `Agendamento #${id} excluído com sucesso!`;
          this.cdr.detectChanges();
          this.carregarAgendas();
        },
        error: (err) => {
          console.error(`Erro DELETE /agendas/${id}:`, err);
          this.erro = this.extrairErro(err, `Não foi possível excluir o agendamento #${id} (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }
}