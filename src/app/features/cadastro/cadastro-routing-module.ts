import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Usuarios } from './pages/usuarios/usuarios';
import { Medicos } from './pages/medicos/medicos';
import { Pacientes } from './pages/pacientes/pacientes';

const routes: Routes = [
  { path: '', redirectTo: 'pacientes', pathMatch: 'full' },
  { path: 'usuarios', component: Usuarios },
  { path: 'medicos', component: Medicos },
  { path: 'pacientes', component: Pacientes }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CadastroRoutingModule {}
