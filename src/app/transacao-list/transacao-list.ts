import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';

// Componente de paginação
// 🚨 Importamos o Service e a Interface
import { Transacao, TransacaoService, PaginatedTransacoes } from '../services/transacao.service';
import { ConfirmationService } from '../core/confirmation';
import { PaginationComponent } from '../pagination/pagination';
import { Observable } from 'rxjs'; //

@Component({
  selector: 'app-transacao-list',
  standalone: true,
  // Certifique-se de que o PaginationComponent está importado aqui!
  imports: [CommonModule, RouterModule, PaginationComponent],
  templateUrl: './transacao-list.html',
  styleUrls: ['./transacao-list.scss'],
})
export class TransacaoListComponent implements OnInit {
  transacoes: Transacao[] = [];
  isLoading: boolean = true;

  // Variáveis de Paginação
  isPaginated: boolean = false;
  currentPage: number = 1;
  totalPages: number = 1;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private confirmationService: ConfirmationService,
    // 🚨 Injeção do TransacaoService
    private transacaoService: TransacaoService
  ) {}

  ngOnInit(): void {
    // 1. Assina as mudanças nos parâmetros da URL (para ler a página)
    this.route.queryParams.subscribe((params) => {
      // Converte o parâmetro 'page' para número ou usa 1 como padrão
      this.currentPage = +params['page'] || 1;
      this.fetchTransacoes();
    });
  }

  fetchTransacoes(): void {
    this.isLoading = true;

    // 🚨 Chamada ao serviço com o número da página atual
    this.transacaoService.getTransacoes(this.currentPage).subscribe({
      next: (response: PaginatedTransacoes) => {
        this.transacoes = response.results;

        // 🚨 Mapeamento dos metadados de paginação do Django
        // O DRF não retorna 'totalPages' diretamente, mas 'count' e o 'page_size'
        // (que é fixo no ViewSet, mas para simplificar, usaremos uma estimativa ou
        // criaremos um campo customizado no Serializer, mas aqui estimamos com base no count).

        // Pelo Serializer, sabemos que o Django usa 25 itens por página.
        const pageSize = 25;
        this.totalPages = Math.ceil(response.count / pageSize);
        this.isPaginated = this.totalPages > 1;

        this.isLoading = false;
        console.log('Transações carregadas da API:', this.transacoes);
      },
      error: (error) => {
        console.error('Erro ao buscar transações na API', error);
        this.isLoading = false;
      },
    });
  }

  onPageChange(page: number): void {
    // Navega para a nova URL (o subscribe no ngOnInit cuidará da busca)
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page: page },
      queryParamsHandling: 'merge',
    });
  }

  excluirTransacao(id: number, descricao: string): void {
    this.confirmationService
      .open({
        title: 'Excluir Transação',
        message: 'Você está prestes a remover uma transação do extrato. Deseja continuar?',
        itemDescription: descricao,
      })
      .subscribe((isConfirmed) => {
        if (isConfirmed) {
          this.performDeletion(id);
        }
      });
  }

  performDeletion(id: number): void {
    this.isLoading = true;

    // 🚨 Chamada ao método de exclusão do serviço
    this.transacaoService.deleteTransacao(id).subscribe({
      next: () => {
        console.log(`[API Call] Transação ${id} excluída com sucesso.`);
        this.fetchTransacoes(); // Recarrega a lista
      },
      error: (error) => {
        console.error('Erro ao excluir transação', error);
        this.isLoading = false;
      },
    });
  }
}
