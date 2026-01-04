import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './pagination.html',
  styleUrls: ['./pagination.scss'],
})
export class PaginationComponent implements OnInit, OnChanges {
  // Propriedades de Entrada (recebidas do TransacaoListComponent)
  @Input() currentPage: number = 1;
  @Input() totalPages: number = 1;

  // Evento de Saída (emitido quando uma nova página é selecionada)
  @Output() pageChange = new EventEmitter<number>();

  // Array de números de página para o *ngFor
  pageRange: number[] = [];

  ngOnInit(): void {
    this.generatePageRange();
  }

  // Monitora mudanças nas propriedades de entrada para regenerar o range
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['totalPages'] || changes['currentPage']) {
      this.generatePageRange();
    }
  }

  // Gera o array de números de página para exibir (simulando paginator.page_range do Django)
  generatePageRange(): void {
    this.pageRange = [];
    if (this.totalPages < 1) return;

    // Lógica para mostrar até 5 links de página (exemplo)
    const maxPagesToShow = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(this.totalPages, startPage + maxPagesToShow - 1);

    // Ajusta o início se chegarmos ao final
    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      this.pageRange.push(i);
    }
  }

  // Função de navegação
  goToPage(page: number): void {
    // 1. Verifica os limites
    if (page < 1 || page > this.totalPages || page === this.currentPage) {
      return;
    }

    // 2. Emite o evento para o componente pai (TransacaoListComponent)
    this.pageChange.emit(page);
  }
}
