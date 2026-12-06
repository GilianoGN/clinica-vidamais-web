import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FilaRoutingModule } from './fila-routing-module';
import { FilaDia } from './pages/fila-dia/fila-dia';

@NgModule({
  declarations: [FilaDia],
  imports: [CommonModule, FormsModule, FilaRoutingModule],
})
export class FilaModule {}
