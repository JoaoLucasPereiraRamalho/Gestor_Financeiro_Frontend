import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

// 🚨 Importamos o Service e a Interface
import { Categoria, CategoriaService } from '../services/categoria.service';
import { ConfirmationService } from '../core/confirmation';

@Component({
  selector: 'app-categoria-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './categoria-list.html',
  styleUrls: ['./categoria-list.scss'],
})
export class CategoriaListComponent implements OnInit {
  categorias: Categoria[] = [];
  isLoading: boolean = true;

  constructor(
    private confirmationService: ConfirmationService,
    // 🚨 Injeção do CategoriaService
    private categoriaService: CategoriaService
  ) {}

  ngOnInit(): void {
    // 🚨 Chama o novo método para buscar dados da API
    this.fetchCategorias();
  }

  fetchCategorias(): void {
    this.isLoading = true;

    // 🚨 Substituição da simulação (setTimeout) pela chamada real ao serviço HTTP
    this.categoriaService.getCategorias().subscribe({
      next: (response: Categoria[]) => {
        this.categorias = response;
        this.isLoading = false;
        console.log('Dados de Categorias carregados da API:', this.categorias);
      },
      error: (error) => {
        console.error('Erro ao buscar categorias na API', error);
        this.isLoading = false;
        // Tratar erro aqui
      },
    });
  }

  excluirCategoria(id: number, nome: string): void {
    this.confirmationService
      .open({
        title: 'Excluir Categoria',
        message: 'Esta ação removerá a categoria e suas referências. Você confirma?',
        itemDescription: nome,
      })
      .subscribe((isConfirmed) => {
        if (isConfirmed) {
          this.performDeletion(id);
        }
      });
  }

  performDeletion(id: number): void {
    // *******************************************************************
    // LÓGICA DE EXCLUSÃO REAL (DEVE SER IMPLEMENTADA NO CategoriaService)
    // Ex: this.categoriaService.deleteCategoria(id).subscribe(() => this.fetchCategorias());
    // *******************************************************************

    console.log(`[API Call] Excluindo categoria ${id}`);
    this.categorias = this.categorias.filter((c) => c.id !== id);
  }
}
