import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Landing } from './features/home/pages/landing/landing';
import { authGuard } from './core/guards/auth-guard';

const routes: Routes = [
  {
    path: '',
    component: Landing
  },
  {
    path: 'login',
    loadChildren: () => import('./features/auth/auth-module').then(m => m.AuthModule)
  },
  {
    path: 'painel',
    loadChildren: () => import('./features/agendamento/agendamento-module').then(m => m.AgendamentoModule),
    canActivate: [authGuard]
  },
  {
    path: 'cadastro',
    loadChildren: () => import('./features/cadastro/cadastro-module').then(m => m.CadastroModule),
    canActivate: [authGuard]
  },
  {
    path: 'agendamento',
    loadChildren: () => import('./features/agendamento/agendamento-module').then(m => m.AgendamentoModule),
    canActivate: [authGuard]
  },
  {
    path: 'fila',
    loadChildren: () => import('./features/fila/fila-module').then(m => m.FilaModule),
    canActivate: [authGuard]
  },
  {
    path: 'atendimento',
    loadChildren: () => import('./features/atendimento/atendimento-module').then(m => m.AtendimentoModule),
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: '',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
