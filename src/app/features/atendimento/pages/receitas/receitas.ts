import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-receitas',
  standalone: false,
  styleUrl: '../../../../../styles/_atendimento.css',
  templateUrl: './receitas.html',
})
export class Receitas implements OnInit {
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  receitas: any[] = [];
  textoImpressao = '';
  receitaImpressaoId: number | null = null;

  novaReceita = {
    atendi_id: null as number | null,
    medicamentos: '',
    posologia: '',
    data_emissao: this.hojeIsoDate(),
  };

  mensagem = '';
  erro = '';
  salvando = false;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarReceitas();
  }

  private hojeIsoDate(): string {
    const hoje = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${hoje.getFullYear()}-${pad(hoje.getMonth() + 1)}-${pad(hoje.getDate())}`;
  }

  private extrairErro(err: any, padrao: string): string {
    const detalhe = Array.isArray(err?.error?.detail)
      ? err.error.detail.map((d: any) => `${d.loc?.join('.')} — ${d.msg}`).join(' | ')
      : err?.error?.detail;
    return detalhe || (typeof err?.error === 'string' ? err.error : '') || padrao;
  }

  carregarReceitas(): void {
    this.erro = '';
    const params = new HttpParams().set('limit', '50').set('skip', '0');

    this.http.get<any[]>(`${this.apiUrl}/receitas/`, { params }).subscribe({
      next: (dados) => {
        this.receitas = Array.isArray(dados) ? [...dados] : [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro GET /receitas/:', err);
        this.erro = this.extrairErro(err, `Erro ao carregar receitas (status ${err?.status || 'rede'}).`);
        this.cdr.detectChanges();
      },
    });
  }

  salvarReceita(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    const payload = {
      atendi_id: Number(this.novaReceita.atendi_id),
      medicamentos: this.novaReceita.medicamentos.trim(),
      posologia: this.novaReceita.posologia.trim(),
      data_emissao: this.novaReceita.data_emissao || this.hojeIsoDate(),
    };

    this.http
      .post(`${this.apiUrl}/receitas/`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = 'Receita emitida com sucesso!';
          this.novaReceita = {
            atendi_id: null,
            medicamentos: '',
            posologia: '',
            data_emissao: this.hojeIsoDate(),
          };
          this.cdr.detectChanges();
          this.carregarReceitas();
        },
        error: (err) => {
          console.error('Erro POST /receitas/:', err);
          this.erro = this.extrairErro(err, `Não foi possível emitir a receita (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  imprimirReceita(id: number): void {
    this.erro = '';
    this.receitaImpressaoId = id;
    this.textoImpressao = '';

    this.http.get(`${this.apiUrl}/receitas/${id}/imprimir`, { responseType: 'text' }).subscribe({
      next: (conteudo) => {
        this.textoImpressao = conteudo;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(`Erro GET /receitas/${id}/imprimir:`, err);
        this.erro = this.extrairErro(err, `Erro ao carregar impressão da receita #${id}.`);
        this.cdr.detectChanges();
      },
    });
  }
}
