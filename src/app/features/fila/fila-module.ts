import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FilaRoutingModule } from './fila-routing-module';
import { FilaDia } from './pages/fila-dia/fila-dia';

@NgModule({
  declarations: [FilaDia],
  imports: [CommonModule, FilaRoutingModule],
})
export class FilaModule {}
