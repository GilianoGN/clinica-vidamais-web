import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-medicos',
  standalone: false,
  styleUrl: '../../../../../styles/_component.css',
  templateUrl: './medicos.html',
})
export class Medicos implements OnInit {
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  medicos: any[] =[];
  novoMedico = {
    nome: '',
    crm: '',
    especialidade: '',
    disponivel: true
  };

  mensagem = '';
  erro = '';
  salvando = false;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarMedicos();
  }

  private extrairErro(err: any, padrao: string): string {
    const detalhe = Array.isArray(err?.error?.detail)
      ? err.error.detail.map((d: any) => `${d.loc?.join('.')} — ${d.msg}`).join(' | ')
      : err?.error?.detail;
    return detalhe || (typeof err?.error === 'string' ? err.error : '') || padrao;
  }

carregarMedicos(): void {
    this.erro = '';
    const params = new HttpParams().set('limit', '50').set('skip', '0');

    this.http.get<any[]>(`${this.apiUrl}/medicos/`, { params }).subscribe({
      next: (dados) => {
        this.medicos = Array.isArray(dados) ? [...dados] : [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro GET /medicos/:', err);
        this.erro = this.extrairErro(err, `Erro ao carregar médicos (status ${err?.status || 'rede'}).`);
        this.cdr.detectChanges();
      }
    });
  }

salvarMedico(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    this.http
      .post(`${this.apiUrl}/medicos/`, this.novoMedico)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.mensagem = 'Médico cadastrado com sucesso!';
          this.novoMedico = { nome: '', crm: '', especialidade: '', disponivel: true };
          this.cdr.detectChanges();
          this.carregarMedicos();
        },
        error: (err) => {
          console.error('Erro POST /medicos/:', err);
          this.erro = this.extrairErro(err, `Não foi possível cadastrar o médico (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        }
      });
  }
}