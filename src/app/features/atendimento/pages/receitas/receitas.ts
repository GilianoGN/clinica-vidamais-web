import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs/operators';

interface DadosImpressaoReceita {
  receitaId: number;
  atendiId: number;
  titulo: string;
  dataEmissao: string;
  medicamentos: string;
  posologia: string;
  statusImpressao: string;
  medicoNome: string;
  medicoCrm: string;
  medicoEspecialidade: string;
  pacienteNome: string;
  pacienteCpf: string;
  pacienteIdade: string;
  pacienteTelefone: string;
}

@Component({
  selector: 'app-receitas',
  standalone: false,
  styleUrl: '../../../../../styles/_atendimento.css',
  templateUrl: './receitas.html',
})
export class Receitas implements OnInit {
  private readonly apiUrl = 'https://clinica-vidamais-api.onrender.com';

  receitas: any[] = [];
  receitaSelecionadaId: number | null = null;
  ultimaReceitaId: number | null = null;

  dadosImpressao: DadosImpressaoReceita | null = null;
  exibirPreviaFallback = false;

  novaReceita = {
    atendi_id: null as number | null,
    medicamentos: '',
    posologia: '',
    data_emissao: this.hojeIsoDate(),
  };

  mensagem = '';
  erro = '';
  salvando = false;
  imprimindo = false;

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const atendiParam = this.route.snapshot.queryParamMap.get('atendimentoId');
    if (atendiParam && !Number.isNaN(Number(atendiParam))) {
      this.novaReceita.atendi_id = Number(atendiParam);
    }
    this.carregarReceitas();
  }

  private hojeIsoDate(): string {
    const hoje = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${hoje.getFullYear()}-${pad(hoje.getMonth() + 1)}-${pad(hoje.getDate())}`;
  }

  private formatarDataBr(dataIso?: string): string {
    if (!dataIso) return '-';
    const limpa = String(dataIso).slice(0, 10);
    const partes = limpa.split('-');
    if (partes.length === 3) {
      return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
    return dataIso;
  }

  private extrairErro(err: any, padrao: string): string {
    const detalhe = Array.isArray(err?.error?.detail)
      ? err.error.detail.map((d: any) => `${d.loc?.join('.')} — ${d.msg}`).join(' | ')
      : err?.error?.detail;
    return detalhe || (typeof err?.error === 'string' ? err.error : '') || padrao;
  }

  private limparFormulario(): void {
    this.receitaSelecionadaId = null;
    this.novaReceita = {
      atendi_id: null,
      medicamentos: '',
      posologia: '',
      data_emissao: this.hojeIsoDate(),
    };
  }

  get receitaAlvoImpressaoId(): number | null {
    return this.receitaSelecionadaId ?? this.ultimaReceitaId;
  }

  carregarReceitas(): void {
    this.erro = '';
    const params = new HttpParams().set('limit', '50').set('skip', '0');

    this.http.get<any[]>(`${this.apiUrl}/receitas/`, { params }).subscribe({
      next: (dados) => {
        this.receitas = Array.isArray(dados) ? [...dados] : [];
        if (this.receitas.length > 0 && this.ultimaReceitaId === null) {
          this.ultimaReceitaId = Number(this.receitas[0].id);
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro GET /receitas/:', err);
        this.erro = this.extrairErro(err, `Erro ao carregar receitas (status ${err?.status || 'rede'}).`);
        this.cdr.detectChanges();
      },
    });
  }

  selecionarReceita(receita: any): void {
    this.mensagem = '';
    this.erro = '';
    this.exibirPreviaFallback = false;
    this.receitaSelecionadaId = Number(receita.id);
    this.ultimaReceitaId = Number(receita.id);
    this.novaReceita = {
      atendi_id: receita.atendi_id !== null && receita.atendi_id !== undefined ? Number(receita.atendi_id) : null,
      medicamentos: receita.medicamentos || '',
      posologia: receita.posologia || '',
      data_emissao: receita.data_emissao ? String(receita.data_emissao).slice(0, 10) : this.hojeIsoDate(),
    };
    this.cdr.detectChanges();
  }

  cancelarEdicao(): void {
    this.mensagem = '';
    this.erro = '';
    this.limparFormulario();
    this.cdr.detectChanges();
  }

  salvarReceita(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    if (this.receitaSelecionadaId !== null) {
      this.atualizarReceita(this.receitaSelecionadaId);
      return;
    }

    const payload = {
      atendi_id: Number(this.novaReceita.atendi_id),
      medicamentos: this.novaReceita.medicamentos.trim(),
      posologia: this.novaReceita.posologia.trim(),
      data_emissao: this.novaReceita.data_emissao || this.hojeIsoDate(),
    };

    this.http
      .post<any>(`${this.apiUrl}/receitas/`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (criada) => {
          if (criada?.id) {
            this.ultimaReceitaId = Number(criada.id);
          }
          this.mensagem = 'Receita emitida com sucesso!';
          this.limparFormulario();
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

  private atualizarReceita(id: number): void {
    const original = this.receitas.find((r) => Number(r.id) === Number(id));
    const payload = {
      atendi_id: original ? Number(original.atendi_id) : Number(this.novaReceita.atendi_id),
      medicamentos: this.novaReceita.medicamentos.trim(),
      posologia: this.novaReceita.posologia.trim(),
      data_emissao: this.novaReceita.data_emissao || this.hojeIsoDate(),
    };

    this.http
      .patch(`${this.apiUrl}/receitas/${id}`, payload)
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.ultimaReceitaId = id;
          this.mensagem = `Receita #${id} atualizada com sucesso!`;
          this.limparFormulario();
          this.cdr.detectChanges();
          this.carregarReceitas();
        },
        error: (err) => {
          if (err?.status === 405) {
            this.salvando = true;
            this.http
              .put(`${this.apiUrl}/receitas/${id}`, payload)
              .pipe(
                finalize(() => {
                  this.salvando = false;
                  this.cdr.detectChanges();
                })
              )
              .subscribe({
                next: () => {
                  this.ultimaReceitaId = id;
                  this.mensagem = `Receita #${id} atualizada com sucesso!`;
                  this.limparFormulario();
                  this.cdr.detectChanges();
                  this.carregarReceitas();
                },
                error: (putErr) => {
                  console.error(`Erro PUT /receitas/${id}:`, putErr);
                  this.erro = this.extrairErro(putErr, `Não foi possível atualizar a receita #${id}.`);
                  this.cdr.detectChanges();
                },
              });
            return;
          }

          console.error(`Erro PATCH /receitas/${id}:`, err);
          this.erro = this.extrairErro(err, `Não foi possível atualizar a receita #${id} (status ${err?.status || 'rede'}).`);
          this.cdr.detectChanges();
        },
      });
  }

  imprimirReceitaSelecionada(): void {
    const id = this.receitaAlvoImpressaoId;
    if (id === null) {
      this.erro = 'Selecione uma receita na tabela para imprimir.';
      this.cdr.detectChanges();
      return;
    }

    this.erro = '';
    this.exibirPreviaFallback = false;
    this.imprimindo = true;

    this.http
      .get<any>(`${this.apiUrl}/receitas/${id}/imprimir`)
      .pipe(
        finalize(() => {
          this.imprimindo = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: async (dadosImpressaoApi) => {
          const baseReceita = this.receitas.find((r) => Number(r.id) === Number(id)) || {};
          const atendiId = Number(dadosImpressaoApi?.atendi_id ?? baseReceita.atendi_id ?? 0);

          const dadosCompletos = await this.montarDadosCompletos(id, atendiId, dadosImpressaoApi, baseReceita);
          this.dadosImpressao = dadosCompletos;
          this.abrirJanelaImpressao(dadosCompletos);
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error(`Erro GET /receitas/${id}/imprimir:`, err);
          this.erro = this.extrairErro(err, `Erro ao preparar impressão da receita #${id}.`);
          this.cdr.detectChanges();
        },
      });
  }

  private async montarDadosCompletos(
    receitaId: number,
    atendiId: number,
    apiData: any,
    baseReceita: any
  ): Promise<DadosImpressaoReceita> {
    let medicoNome = '-';
    let medicoCrm = '-';
    let medicoEspecialidade = '-';

    let pacienteNome = '-';
    let pacienteCpf = '-';
    let pacienteIdade = '-';
    let pacienteTelefone = '-';

    try {
      if (atendiId > 0) {
        const atendimento: any = await this.http.get(`${this.apiUrl}/atendimentos/${atendiId}`).toPromise();
        const agendaId = atendimento?.agenda_id;

        if (agendaId) {
          const agenda: any = await this.http.get(`${this.apiUrl}/agendas/${agendaId}`).toPromise();

          if (agenda?.medico_id) {
            const medico: any = await this.http.get(`${this.apiUrl}/medicos/${agenda.medico_id}`).toPromise();
            medicoNome = medico?.nome || '-';
            medicoCrm = medico?.crm || '-';
            medicoEspecialidade = medico?.especialidade || '-';
          }

          if (agenda?.paciente_id) {
            const paciente: any = await this.http.get(`${this.apiUrl}/pacientes/${agenda.paciente_id}`).toPromise();
            pacienteNome = paciente?.nome || '-';
            pacienteCpf = paciente?.cpf || '-';
            pacienteIdade = paciente?.idade !== undefined && paciente?.idade !== null ? `${paciente.idade} anos` : '-';
            pacienteTelefone = paciente?.telefone || '-';
          }
        }
      }
    } catch (e) {
      console.warn('Não foi possível carregar dados auxiliares de médico/paciente para impressão:', e);
    }

    return {
      receitaId,
      atendiId,
      titulo: apiData?.titulo || 'RECEITUÁRIO MÉDICO - CLÍNICA VIDA+',
      dataEmissao: this.formatarDataBr(apiData?.data_emissao || baseReceita?.data_emissao),
      medicamentos: apiData?.medicamentos || baseReceita?.medicamentos || '-',
      posologia: apiData?.posologia || baseReceita?.posologia || '-',
      statusImpressao: apiData?.status_impressao || 'Documento formatado para emissão',
      medicoNome,
      medicoCrm,
      medicoEspecialidade,
      pacienteNome,
      pacienteCpf,
      pacienteIdade,
      pacienteTelefone,
    };
  }

  private escaparHtml(texto: string): string {
    return String(texto || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/\n/g, '<br>');
  }

  private abrirJanelaImpressao(d: DadosImpressaoReceita): void {
    const janela = window.open('', '_blank', 'width=820,height=900');
    if (!janela) {
      this.exibirPreviaFallback = true;
      return;
    }

    const html = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <title>${this.escaparHtml(d.titulo)} - #${d.receitaId}</title>
        <style>
          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #1e293b;
            margin: 32px;
            line-height: 1.5;
          }
          .cabecalho {
            border-bottom: 2px solid #0d6efd;
            padding-bottom: 14px;
            margin-bottom: 22px;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
          }
          .cabecalho h1 {
            margin: 0;
            font-size: 1.35rem;
            color: #0d6efd;
          }
          .meta {
            text-align: right;
            font-size: 0.9rem;
            color: #475569;
          }
          .secao {
            border: 1px solid #dbe3ee;
            border-radius: 8px;
            padding: 14px 18px;
            margin-bottom: 16px;
            background: #f8fafc;
          }
          .secao h2 {
            margin: 0 0 8px;
            font-size: 0.95rem;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #0f172a;
          }
          .grid-2 {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px 20px;
            font-size: 0.95rem;
          }
          .bloco-texto {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            padding: 12px;
            margin-top: 6px;
            font-size: 0.98rem;
          }
          .rodape {
            margin-top: 40px;
            padding-top: 16px;
            border-top: 1px dashed #cbd5e1;
            display: flex;
            justify-content: space-between;
            font-size: 0.85rem;
            color: #64748b;
          }
          @media print {
            body { margin: 16px; }
          }
        </style>
      </head>
      <body>
        <div class="cabecalho">
          <div>
            <h1>${this.escaparHtml(d.titulo)}</h1>
            <div>Receita Nº <strong>#${d.receitaId}</strong> • Atendimento #${d.atendiId}</div>
          </div>
          <div class="meta">
            <div><strong>Data de Emissão:</strong> ${this.escaparHtml(d.dataEmissao)}</div>
            <div>${this.escaparHtml(d.statusImpressao)}</div>
          </div>
        </div>

        <div class="secao">
          <h2>Dados do Médico</h2>
          <div class="grid-2">
            <div><strong>Médico(a):</strong> ${this.escaparHtml(d.medicoNome)}</div>
            <div><strong>CRM:</strong> ${this.escaparHtml(d.medicoCrm)}</div>
            <div><strong>Especialidade:</strong> ${this.escaparHtml(d.medicoEspecialidade)}</div>
          </div>
        </div>

        <div class="secao">
          <h2>Dados do Paciente</h2>
          <div class="grid-2">
            <div><strong>Paciente:</strong> ${this.escaparHtml(d.pacienteNome)}</div>
            <div><strong>CPF:</strong> ${this.escaparHtml(d.pacienteCpf)}</div>
            <div><strong>Idade:</strong> ${this.escaparHtml(d.pacienteIdade)}</div>
            <div><strong>Telefone:</strong> ${this.escaparHtml(d.pacienteTelefone)}</div>
          </div>
        </div>

        <div class="secao">
          <h2>Medicamentos Prescritos</h2>
          <div class="bloco-texto">${this.escaparHtml(d.medicamentos)}</div>
        </div>

        <div class="secao">
          <h2>Posologia e Orientações</h2>
          <div class="bloco-texto">${this.escaparHtml(d.posologia)}</div>
        </div>

        <div class="rodape">
          <span>Clínica Vida+</span>
          <span>Assinatura e Carimbo do Profissional</span>
        </div>

        <script>
          window.onload = function () {
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    janela.document.open();
    janela.document.write(html);
    janela.document.close();
  }
}