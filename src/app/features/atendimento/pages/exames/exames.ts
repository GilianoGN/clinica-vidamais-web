import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-exames',
  standalone: false,
  styleUrl: '../../../../../styles/_atendimento.css',
  templateUrl: './exames.html',
})
export class Exames implements OnInit {
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  exames: any[] = [];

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

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarExames();
  }

  private extrairErro(err: any, padrao: string): string {
    const detalhe = Array.isArray(err?.error?.detail)
      ? err.error.detail.map((d: any) => `${d.loc?.join('.')} — ${d.msg}`).join(' | ')
      : err?.error?.detail;
    return detalhe || (typeof err?.error === 'string' ? err.error : '') || padrao;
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

  salvarExame(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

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
          this.novoExame = {
            atendi_id: null,
            nome_exame: '',
            resultado: 'Aguardando resultado',
            valor_exame: 0,
            status: 'Solicitado',
          };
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
}