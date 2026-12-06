import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-pacientes',
  standalone: false,
  styleUrl: '../../../../../styles/_component.css',
  templateUrl: './pacientes.html',
})
export class Pacientes implements OnInit {
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  pacientes: any[] = [];
  estatisticas: any = null;

  pacienteSelecionadoId: number | null = null;
  pacienteSelecionadoNome = '';

  novoPaciente = {
    nome: '',
    cpf: '',
    idade: 1,
    telefone: '',
    documento_em_dia: true,
    pagamento_em_dia: true,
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
    this.carregarDados();
  }

  private extrairErro(err: any, padrao: string): string {
    const detalhe = Array.isArray(err?.error?.detail)
      ? err.error.detail.map((d: any) => `${d.loc?.join('.')} — ${d.msg}`).join(' | ')
      : err?.error?.detail;
    return detalhe || (typeof err?.error === 'string' ? err.error : '') || padrao;
  }

  private limparFormulario(): void {
    this.pacienteSelecionadoId = null;
    this.pacienteSelecionadoNome = '';
    this.novoPaciente = {
      nome: '',
      cpf: '',
      idade: 1,
      telefone: '',
      documento_em_dia: true,
      pagamento_em_dia: true,
    };
  }

  carregarDados(): void {
    this.erro = '';
    const params = new HttpParams().set('limit', '50').set('skip', '0');

    this.http.get<any[]>(`${this.apiUrl}/pacientes/`, { params }).subscribe({
      next: (dados) => {
        this.pacientes = Array.isArray(dados) ? [...dados] : [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro GET /pacientes/:', err);
        this.erro = this.extrairErro(err, `Erro ao carregar pacientes (status ${err?.status || 'rede'}).`);
        this.cdr.detectChanges();
      },
    });

    this.http.get<any>(`${this.apiUrl}/pacientes/estatisticas`).subscribe({
      next: (stats) => {
        this.estatisticas = stats ? { ...stats } : null;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro GET /pacientes/estatisticas:', err);
      },
    });
  }

  selecionarPaciente(paciente: any): void {
    this.mensagem = '';
    this.erro = '';
    this.pacienteSelecionadoId = Number(paciente.id);
    this.pacienteSelecionadoNome = paciente.nome || '';
    this.novoPaciente = {
      nome: paciente.nome || '',
      cpf: paciente.cpf || '',
      idade: Number(paciente.idade ?? 1),
      telefone: paciente.telefone || '',
      documento_em_dia: Boolean(paciente.documento_em_dia),
      pagamento_em_dia: Boolean(paciente.pagamento_em_dia),
    };
    this.cdr.detectChanges();
  }

  cancelarEdicao(): void {
    this.mensagem = '';
    this.erro = '';
    this.limparFormulario();
    this.cdr.detectChanges();
  }

  salvarPaciente(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    if (this.pacienteSelecionadoId !== null) {
      this.atualizarPaciente(this.pacienteSelecionadoId);
      return;
    }

    const payload = {
      nome: this.novoPaciente.nome.trim(),
      cpf: this.novoPaciente.cpf.trim(),
      idade: Number(this.novoPaciente.idade),
      telefone: this.novoPaciente.telefone.trim(),
      documento_em_dia: Boolean(this.novoPaciente.documento_em_dia),
      pagamento_em_dia: Boolean(this.novoPaciente.pagamento_em_dia),
    };

    this.http
      .post(`${this.apiUrl}/pacientes/`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = 'Paciente cadastrado com sucesso!';
          this.limparFormulario();
          this.cdr.detectChanges();
          this.carregarDados();
        },
        error: (err) => {
          console.error('Erro POST /pacientes/:', err);
          this.erro = this.extrairErro(err, `Não foi possível cadastrar o paciente (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  private atualizarPaciente(id: number): void {
    const payload = {
      nome: this.novoPaciente.nome.trim(),
      cpf: this.novoPaciente.cpf.trim(),
      idade: Number(this.novoPaciente.idade),
      telefone: this.novoPaciente.telefone.trim(),
      documento_em_dia: Boolean(this.novoPaciente.documento_em_dia),
      pagamento_em_dia: Boolean(this.novoPaciente.pagamento_em_dia),
    };

    this.http
      .patch(`${this.apiUrl}/pacientes/${id}`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = `Paciente #${id} atualizado com sucesso!`;
          this.limparFormulario();
          this.cdr.detectChanges();
          this.carregarDados();
        },
        error: (err) => {
          if (err?.status === 405) {
            this.salvando = true;
            this.http
              .put(`${this.apiUrl}/pacientes/${id}`, payload)
              .pipe(
                finalize(() => {
                  this.salvando = false;
                  this.cdr.detectChanges();
                })
              )
              .subscribe({
                next: () => {
                  this.mensagem = `Paciente #${id} atualizado com sucesso!`;
                  this.limparFormulario();
                  this.cdr.detectChanges();
                  this.carregarDados();
                },
                error: (putErr) => {
                  console.error(`Erro PUT /pacientes/${id}:`, putErr);
                  this.erro = this.extrairErro(putErr, `Não foi possível atualizar o paciente #${id}.`);
                  this.cdr.detectChanges();
                },
              });
            return;
          }

          console.error(`Erro PATCH /pacientes/${id}:`, err);
          this.erro = this.extrairErro(err, `Não foi possível atualizar o paciente #${id} (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  excluirPacienteSelecionado(): void {
    if (this.pacienteSelecionadoId === null) return;

    const id = this.pacienteSelecionadoId;
    const nome = this.pacienteSelecionadoNome || `#${id}`;

    if (!confirm(`Deseja realmente excluir o paciente "${nome}" (#${id})?`)) {
      return;
    }

    this.mensagem = '';
    this.erro = '';
    this.excluindo = true;

    this.http
      .delete(`${this.apiUrl}/pacientes/${id}`)
      .pipe(
        finalize(() => {
          this.excluindo = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.limparFormulario();
          this.mensagem = `Paciente "${nome}" excluído com sucesso!`;
          this.cdr.detectChanges();
          this.carregarDados();
        },
        error: (err) => {
          console.error(`Erro DELETE /pacientes/${id}:`, err);
          this.erro = this.extrairErro(err, `Não foi possível excluir o paciente #${id} (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }
}