import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgendamentoRoutingModule } from './agendamento-routing-module';
import { NovoAgendamento } from './pages/novo-agendamento/novo-agendamento';
import { ConfirmarAgendamento } from './pages/confirmar-agendamento/confirmar-agendamento';

@NgModule({
  declarations: [NovoAgendamento, ConfirmarAgendamento],
  imports: [CommonModule, FormsModule, AgendamentoRoutingModule],
})
export class AgendamentoModule {}
