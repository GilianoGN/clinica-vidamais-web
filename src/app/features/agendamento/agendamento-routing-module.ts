import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NovoAgendamento } from './pages/novo-agendamento/novo-agendamento';
import { ConfirmarAgendamento } from './pages/confirmar-agendamento/confirmar-agendamento';

const routes: Routes = [
  { path: '', redirectTo: 'novo', pathMatch: 'full' },
  { path: 'novo', component: NovoAgendamento },
  { path: 'confirmar', component: ConfirmarAgendamento}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AgendamentoRoutingModule {}
