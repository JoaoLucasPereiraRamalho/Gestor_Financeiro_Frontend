import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

// 🚨 Importa o Service e as Interfaces
import { Conta, ContaService } from '../services/conta.service';
import { ConfirmationService } from '../core/confirmation';

@Component({
  selector: 'app-conta-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './conta-list.html',
  styleUrls: ['./conta-list.scss'],
})
export class ContaListComponent implements OnInit {
  contas: Conta[] = [];
  isLoading: boolean = true;

  constructor(
    private router: Router,
    private confirmationService: ConfirmationService,
    // 🚨 Injeção do ContaService
    private contaService: ContaService
  ) {}

  ngOnInit(): void {
    // Chama o método para buscar dados da API
    this.fetchContas();
  }

  fetchContas(): void {
    this.isLoading = true;

    // 🚨 Substituição da simulação (setTimeout) pela chamada real ao serviço HTTP
    this.contaService.getContas().subscribe({
      next: (response: Conta[]) => {
        this.contas = response;
        this.isLoading = false;
        console.log('Dados de Contas carregados da API:', this.contas);
      },
      error: (error) => {
        console.error('Erro ao buscar contas na API', error);
        this.isLoading = false;
        // Tratar erro aqui (ex: redirecionar para login se for erro 401)
      },
    });
  }

  excluirConta(id: number, nome: string): void {
    this.confirmationService
      .open({
        title: 'Excluir Conta',
        message: 'Atenção! Esta ação pode afetar transações associadas. Você confirma a exclusão?',
        itemDescription: nome,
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
    this.contaService.deleteConta(id).subscribe({
      next: () => {
        console.log(`[API Call] Conta ${id} excluída com sucesso.`);
        this.fetchContas(); // Recarrega a lista
      },
      error: (error) => {
        console.error('Erro ao excluir conta', error);
        this.isLoading = false;
      },
    });
  }
}
