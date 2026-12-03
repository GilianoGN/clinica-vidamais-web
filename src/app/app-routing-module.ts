import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Landing } from './features/home/pages/landing/landing';
const routes: Routes = [
  { path: '', component: Landing, },
  { path: 'login', loadChildren: () => import('./features/auth/auth-module').then(m => m.AuthModule)},
  { path: '**', redirectTo: '', pathMatch: 'full'}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
