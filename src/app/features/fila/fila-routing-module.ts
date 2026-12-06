import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FilaDia } from './pages/fila-dia/fila-dia';

const routes: Routes = [
  { path: '', component: FilaDia },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FilaRoutingModule {}
