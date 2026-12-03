import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AtendimentoRoutingModule } from './atendimento-routing-module';
import { Evolucao } from './pages/evolucao/evolucao';
import { Exames } from './pages/exames/exames';
import { Receitas } from './pages/receitas/receitas';

@NgModule({
  declarations: [Evolucao, Exames, Receitas],
  imports: [CommonModule, AtendimentoRoutingModule],
})
export class AtendimentoModule {}
