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

  novoPaciente = {
    nome: '',
    cpf: '',
    idade: 1,
    telefone: '',
    documento_em_dia: true,
    pagamento_em_dia: true
  };

  mensagem = '';
  erro = '';
  salvando = false;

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
      }
    });

    this.http.get<any>(`${this.apiUrl}/pacientes/estatisticas`).subscribe({
      next: (stats) => {
        this.estatisticas = stats ? { ...stats } : null;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro GET /pacientes/estatisticas:', err);
      }
    });
  }

  salvarPaciente(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    this.http
      .post(`${this.apiUrl}/pacientes/`, this.novoPaciente)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = 'Paciente cadastrado com sucesso!';
          this.novoPaciente = {
            nome: '',
            cpf: '',
            idade: 1,
            telefone: '',
            documento_em_dia: true,
            pagamento_em_dia: true
          };
          this.cdr.detectChanges();
          this.carregarDados();
        },
        error: (err) => {
          console.error('Erro POST /pacientes/:', err);
          this.erro = this.extrairErro(err, `Não foi possível cadastrar o paciente (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        }
      });
  }
}