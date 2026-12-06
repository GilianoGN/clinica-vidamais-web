import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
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

  novoAtendimento = {
    agenda_id: null as number | null,
    data_atendi: '',
    evolucao_clinica: '',
    diagnostico: '',
  };

  mensagem = '';
  erro = '';
  salvando = false;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarAtendimentos();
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
        this.erro = this.extrairErro(err, `Erro ao carrgar atendimentos (status ${err?.status || 'rede'}).`);
        this.cdr.detectChanges();
      },
    });
  }

  salvarAtendimento(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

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
          this.mensagem = 'Evolução e atendimento registrado com sucesso!';
          this.novoAtendimento = {
            agenda_id: null,
            data_atendi: '',
            evolucao_clinica: '',
            diagnostico: '',
          };
          this.cdr.detectChanges();
          this.carregarAtendimentos();
        },
        error: (err) => {
          console.error('Erro POST /atendimento/:', err);
          this.erro = this.extrairErro(err, `Não foi possível registrar o atendimento (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }
}