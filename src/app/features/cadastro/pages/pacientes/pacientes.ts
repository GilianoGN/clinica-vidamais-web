import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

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

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.erro = '';
    this.http.get<any[]>(`${this.apiUrl}/pacientes/?limit=50&skip=0`).subscribe({
      next: (dados) => (this.pacientes = dados),
      error: (err) => (this.erro = err?.error?.detail || 'Erro ao carregar pacientes.')
    });

    this.http.get<any>(`${this.apiUrl}/pacientes/estatisticas`).subscribe({
      next: (stats) => (this.estatisticas = stats),
      error: () => {}
    });
  }

  salvarPaciente(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    this.http.post(`${this.apiUrl}/pacientes/`, this.novoPaciente).subscribe({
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
        this.salvando = false;
        this.carregarDados();
      },
      error: (err) => {
        this.erro = err?.error?.detail || 'Não foi possível cadastrar o paciente.';
        this.salvando = false;
      }
    });
  }
}