import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-confirmar-agendamento',
  standalone: false,
  styleUrl: '../../../../../styles/_agendamento.css',
  templateUrl: './confirmar-agendamento.html',
})
export class ConfirmarAgendamento implements OnInit {
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  agendas: any[] = [];
  mensagem = '';
  erro = '';
  processandoId: number | null = null;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarAgendas();
  }

  private extrairErro(err: any, padrao: string): string {
    const detalhe = Array.isArray(err?.error?.detail)
      ? err.error.detail.map((d: any) => `${d.loc?.join('.')} — ${d.msg}`).join(' | ')
      : err?.error?.detail;
    return detalhe || (typeof err?.error === 'string' ? err.error : '') || padrao;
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

  confirmarAgendamento(agenda: any): void {
    this.mensagem = '';
    this.erro = '';
    this.processandoId = agenda.id;

    const body = {
      status: 'Confirmada',
      pago: true,
    };

    this.http
      .patch(`${this.apiUrl}/agendas/${agenda.id}`, body)
      .pipe(
        finalize(() => {
          this.processandoId = null;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = `Agendamento #${agenda.id} confirmado.`;
          this.cdr.detectChanges();
          this.carregarAgendas();
        },
        error: (err) => {
          console.error(`Erro PATCH /agendas/${agenda.id}:`, err);
          this.erro = this.extrairErro(err, 'Não foi possível confirmar o agendamento.');
          this.cdr.detectChanges();
        }
      });
  }

  cancelarMedico(agenda: any): void {
    this.mensagem = '';
    this.erro = '';
    this.processandoId = agenda.id;

    this.http
      .patch(`${this.apiUrl}/agendas/${agenda.id}/cancelar-medico`, {})
      .pipe(
        finalize(() => {
          this.processandoId = null;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = `Agendamento #${agenda.id} cancelado.`;
          this.cdr.detectChanges();
          this.carregarAgendas();
        },
        error: (err) => {
          console.error(`Erro PATCH /agendas/${agenda.id}/cancelar-medico:`, err);
          this.erro = this.extrairErro(err, 'Não foi possível cancelar o agendamento.');
          this.cdr.detectChanges();
        }
      });
  }
}