import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CadastroRoutingModule } from './cadastro-routing-module';
import { Usuarios } from './pages/usuarios/usuarios';
import { Medicos } from './pages/medicos/medicos';
import { Pacientes } from './pages/pacientes/pacientes';

@NgModule({
  declarations: [Usuarios, Medicos, Pacientes],
  imports: [CommonModule, CadastroRoutingModule],
})
export class CadastroModule {}
