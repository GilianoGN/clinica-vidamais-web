import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-novo-agendamento',
  standalone: false,
  styleUrl: '../../../../../styles/_agendamento.css',
  templateUrl: './novo-agendamento.html',
})
export class NovoAgendamento implements OnInit{
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  pacientes: any[] = [];
  medicos: any[] = [];
  agendas: any[] = [];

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
    ? err.error.detail.map((d: any) => `${d.loc?.join('.')} - ${d.msg}`).join(' | ')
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

  private carregarAuxiliares(): void {
    const params = new HttpParams().set('limit', '50').set('skip', '0');

    this.http.get<any[]>(`${this.apiUrl}/pacientes/`, { params }).subscribe({
      next: (dados) => {
        this.pacientes = Array.isArray(dados) ? [...dados] : [];
        this.cdr.detectChanges();
      },
        error: () => {}
    });

    this.http.get<any[]>(`${this.apiUrl}/medicos/`, { params }).subscribe({
      next: (dados) => {
        this.medicos = Array.isArray(dados) ? [...dados] : [];
        this.cdr.detectChanges();
      },
        error: () => {}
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
        }
    });
  }

  salvarAgendamento(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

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
      ).subscribe({
        next: () => {
          this.mensagem = 'Agendamento criado com sucesso!';
          this.novoAgendamento = {
            data_hora: '',
            paciente_id: null,
            medico_id: null,
            tipo_atendi: 'Normal',
            status: 'Agendada',
            valor_consulta: 150,
            pago: false,
          };
          this.cdr.detectChanges();
          this.carregarAgendas();
        },
        error: (err) => {
          console.error('Erro POST /agendas/:', err);
          this.erro = this.extrairErro(err, `Não foi possível criar o agendamento (status ${err?.status || 'rede'})`);
          this.cdr.detectChanges();
        }
      });
  }
}
