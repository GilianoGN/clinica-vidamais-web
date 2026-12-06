import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-fila-dia',
  standalone: false,
  styleUrl: './fila-dia.css',
  templateUrl: './fila-dia.html',
})
export class FilaDia implements OnInit {
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  fila: any[] = [];
  pacientesMap = new Map<number, string>();
  medicosMap = new Map<number, string>();
  ultimoChamado: any = null;

  mostrarFormAtendimento = false;
  salvandoAtendimento = false;

  novoAtendimento = {
    agenda_id: null as number | null,
    data_atendi: '',
    evolucao_clinica: '',
    diagnostico: '',
  };

  mensagem = '';
  erro = '';
  carregando = false;
  chamandoProximo = false;

  constructor(
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarAuxiliares();
    this.carregarFila();
  }

  private extrairErro(err: any, padrao: string): string {
    const detalhe = Array.isArray(err?.error?.detail)
      ? err.error.detail.map((d: any) => `${d.loc?.join('.')} - ${d.msg}`).join(' | ')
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

  private carregarAuxiliares(): void {
    const params = new HttpParams().set('limit', '100').set('skip', '0');

    this.http.get<any[]>(`${this.apiUrl}/pacientes/`, { params }).subscribe({
      next: (dados) => {
        this.pacientesMap.clear();
        if (Array.isArray(dados)) {
          dados.forEach((p) => this.pacientesMap.set(Number(p.id), p.nome));
        }
        this.cdr.detectChanges();
      },
      error: () => {},
    });

    this.http.get<any[]>(`${this.apiUrl}/medicos/`, { params }).subscribe({
      next: (dados) => {
        this.medicosMap.clear();
        if (Array.isArray(dados)) {
          dados.forEach((m) => this.medicosMap.set(Number(m.id), m.nome));
        }
        this.cdr.detectChanges();
      },
      error: () => {},
    });
  }

  nomePaciente(id: number): string {
    const nome = this.pacientesMap.get(Number(id));
    return nome ? `${id} — ${nome}` : `#${id}`;
  }

  nomeMedico(id: number): string {
    const nome = this.medicosMap.get(Number(id));
    return nome ? `${id} — ${nome}` : `#${id}`;
  }

  carregarFila(): void {
    this.erro = '';
    this.carregando = true;

    this.http
      .get<any[]>(`${this.apiUrl}/agendas/fila-fifo`)
      .pipe(
        finalize(() => {
          this.carregando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (dados) => {
          this.fila = Array.isArray(dados) ? [...dados] : [];
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro GET /agendas/fila-fifo:', err);
          this.erro = this.extrairErro(err, `Erro ao carregar a fila (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  chamarProximo(): void {
    this.mensagem = '';
    this.erro = '';
    this.mostrarFormAtendimento = false;
    this.chamandoProximo = true;

    this.http
      .post<any>(`${this.apiUrl}/agendas/fila-fifo/chamar-proximo`, {})
      .pipe(
        finalize(() => {
          this.chamandoProximo = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (chamado) => {
          this.ultimoChamado = chamado || null;
          this.mensagem = chamado?.id
            ? `Próximo chamado: Agendamento #${chamado.id} (Paciente ${this.nomePaciente(chamado.paciente_id)}). Confirme abaixo para gerar o atendimento.`
            : 'Próximo paciente chamado com sucesso!';
          this.cdr.detectChanges();
          this.carregarFila();
        },
        error: (err) => {
          console.error('Erro POST /agendas/fila-fifo/chamar-proximo:', err);
          this.erro = this.extrairErro(err, `Não foi possível chamar o próximo (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  abrirConfirmacaoAtendimento(chamado?: any): void {
    const alvo = chamado || this.ultimoChamado;
    if (!alvo?.id) return;

    this.erro = '';
    this.novoAtendimento = {
      agenda_id: Number(alvo.id),
      data_atendi: this.agoraLocalInput(),
      evolucao_clinica: '',
      diagnostico: '',
    };
    this.mostrarFormAtendimento = true;
    this.cdr.detectChanges();
  }

  cancelarConfirmacaoAtendimento(): void {
    this.mostrarFormAtendimento = false;
    this.cdr.detectChanges();
  }

  confirmarEGerarAtendimento(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvandoAtendimento = true;

    const payload = {
      agenda_id: Number(this.novoAtendimento.agenda_id),
      data_atendi: this.formatarDataHoraSemZ(this.novoAtendimento.data_atendi),
      evolucao_clinica: this.novoAtendimento.evolucao_clinica.trim(),
      diagnostico: this.novoAtendimento.diagnostico.trim(),
    };

    this.http
      .post<any>(`${this.apiUrl}/atendimentos/`, payload)
      .pipe(
        finalize(() => {
          this.salvandoAtendimento = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (criado) => {
          this.mostrarFormAtendimento = false;
          this.mensagem = criado?.id
            ? `Atendimento #${criado.id} gerado para a Agenda #${payload.agenda_id}!`
            : `Atendimento gerado para a Agenda #${payload.agenda_id}!`;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro POST /atendimentos/:', err);
          this.erro = this.extrairErro(err, `Não foi possível gerar o atendimento (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  irParaEvolucao(agendaId?: number): void {
    const id = agendaId ?? this.ultimoChamado?.id;
    this.router.navigate(['/atendimento/evolucao'], {
      queryParams: id ? { agendaId: id } : undefined,
    });
  }
}