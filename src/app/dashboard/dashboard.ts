import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

// 🚨 Importe a biblioteca Chart.js
import { Chart } from 'chart.js/auto';

// Importa o novo serviço e interfaces
import { DashboardData, DashboardService } from '../services/dashboard.service';
import { Conta } from '../services/conta.service';
import { Transacao } from '../services/transacao.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  // Adicione o CurrencyPipe aqui (vem do CommonModule, já importado)
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss'],
})
export class DashboardComponent implements OnInit {
  // Referências aos elementos <canvas> no template para inicializar o Chart.js
  @ViewChild('balancoChart', { static: false }) balancoChartRef!: ElementRef;
  @ViewChild('despesasChart', { static: false }) despesasChartRef!: ElementRef;

  // Variável para armazenar todos os dados brutos da API
  dashboardData: DashboardData | null = null;
  isLoading: boolean = true;
  errorMessage: string | null = null;

  // Variáveis auxiliares para cards e listas (opcional, mas facilita o template)
  saldoTotal: number = 0;
  receitaMes: number = 0;
  despesaMes: number = 0;
  saldoMes: number = 0;
  contas: Conta[] = [];
  extratoRecente: Transacao[] = [];

  constructor(private dashboardService: DashboardService, public router: Router) {}

  ngOnInit(): void {
    this.fetchDashboardData();
  }

  fetchDashboardData(): void {
    this.isLoading = true;
    this.errorMessage = null; // Limpa erros anteriores

    this.dashboardService.getDashboardData().subscribe({
      next: (data: DashboardData) => {
        this.dashboardData = data;

        // Mapeamento dos dados (conversão de strings do Django para number no TS)
        this.saldoTotal = Number(data.saldo_total);
        this.receitaMes = Number(data.receita_mes);
        this.despesaMes = Number(data.despesa_mes);
        this.saldoMes = Number(data.saldo_mes);
        this.contas = data.contas;
        this.extratoRecente = data.extrato_recente;

        this.isLoading = false;

        // Chama a função que inicializa os gráficos APÓS a view ser renderizada
        // Usamos setTimeout para garantir que o <canvas> esteja disponível no DOM
        setTimeout(() => this.initializeCharts(data), 0);
      },
      error: (error) => {
        console.error('Erro ao carregar dados do Dashboard:', error);
        this.errorMessage =
          'Não foi possível carregar o dashboard. Verifique sua conexão ou status de login.';
        this.isLoading = false;
      },
    });
  }

  /**
   * Inicializa os gráficos Chart.js com os dados recebidos da API.
   * @param data Os dados de gráficos retornados pelo Django.
   */
  private initializeCharts(data: DashboardData): void {
    // Verifica se as referências do HTML estão disponíveis
    if (this.balancoChartRef && this.despesasChartRef) {
      // --- Gráfico de Balanço Mensal (Linha) ---
      new Chart(this.balancoChartRef.nativeElement, {
        type: 'line',
        data: {
          labels: data.chart_balanco_labels,
          datasets: [
            {
              label: 'Balanço (R$)',
              data: data.chart_balanco_data.map(Number),
              backgroundColor: 'rgba(54, 162, 235, 0.5)',
              borderColor: 'rgba(54, 162, 235, 1)',
              borderWidth: 2,
              tension: 0.3,
              fill: true,
            },
          ],
        },
        options: {
          responsive: true,
          scales: {
            y: { beginAtZero: true },
          },
        },
      });

      // --- Gráfico de Despesas por Categoria (Pizza) ---
      new Chart(this.despesasChartRef.nativeElement, {
        type: 'pie',
        data: {
          labels: data.chart_despesas_labels,
          datasets: [
            {
              data: data.chart_despesas_data.map(Number),
              backgroundColor: this.generateColors(data.chart_despesas_labels.length), // Usa função auxiliar
              hoverOffset: 4,
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            legend: { position: 'top' },
            title: { display: true, text: 'Distribuição de Despesas' },
          },
        },
      });
    }
  }

  // Função auxiliar para gerar cores (copiada do seu JS original)
  private generateColors(count: number): string[] {
    const colors = [];
    for (let i = 0; i < count; i++) {
      const hue = i * (360 / count);
      colors.push(`hsl(${hue}, 70%, 50%)`);
    }
    return colors;
  }

  // Método auxiliar para navegação (útil para Transações Recentes)
  // Nota: Use routerLink diretamente no HTML para melhor performance
  goToEditTransacao(id: number): void {
    // this.router.navigate(['/editar-transacao', id]);
  }
}
