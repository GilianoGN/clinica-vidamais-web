import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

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

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.carregarMedicos();
  }

  carregarMedicos(): void {
    this.erro = '';
    this.http.get<any[]>(`${this.apiUrl}/medicos/?limit=50&skip=0`).subscribe({
      next: (dados) => (this.medicos = dados),
      error: (err) => (this.erro = err?.error?.detail || 'Erro ao carregar médicos.')
    });
  }

  salvarMedico(): void {
    this.mensagem = '';
    this.erro = '';
    this.salvando = true;

    this.http.post(`${this.apiUrl}/medicos/`, this.novoMedico).subscribe({
      next: () => {
        this.mensagem = 'Médico cadastrado com sucesso!';
        this.novoMedico = { nome: '', crm: '', especialidade: '', disponivel: true };
        this.salvando = false;
        this.carregarMedicos();
      },
      error: (err) => {
        this.erro = err?.error?.detail || 'Não foi possível cadastrar o médico.';
        this.salvando = false;
      }
    });
  }
}