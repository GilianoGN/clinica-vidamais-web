import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Evolucao } from './pages/evolucao/evolucao';
import { Exames } from './pages/exames/exames';
import { Receitas } from './pages/receitas/receitas';

const routes: Routes = [
  { path: '', redirectTo: 'evolucao', pathMatch: 'full' },
  { path: 'evolucao', component: Evolucao },
  { path: 'exames', component: Exames },
  { path: 'receitas', component: Receitas },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AtendimentoRoutingModule {}
