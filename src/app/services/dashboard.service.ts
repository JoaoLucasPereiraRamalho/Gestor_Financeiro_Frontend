import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interfaces importadas dos outros serviços (para referenciar listas)
import { Conta } from './conta.service';
import { Transacao } from './transacao.service';

// --- INTERFACES ESPECÍFICAS DO DASHBOARD ---

// 1. Estrutura de DADOS DE GRÁFICO (para despesas, balanço, etc.)
interface ChartData {
  labels: string[];
  data: number[]; // Usamos number, pois o Angular pode ter problemas com Decimal nativo
}

// 2. Estrutura COMPLETA do JSON retornado pela /api/dashboard/
export interface DashboardData {
  // Dados dos Cards de Resumo (o backend pode enviar Decimals como strings)
  saldo_total: string;
  receita_mes: string;
  despesa_mes: string;
  saldo_mes: string;

  // Listas (usando interfaces já definidas)
  contas: Conta[]; // Lista de Contas
  extrato_recente: Transacao[]; // Lista de Transações recentes

  // Dados de Gráficos (mapeando o que foi gerado no Django)
  chart_despesas_labels: string[];
  chart_despesas_data: string[];
  chart_balanco_labels: string[];
  chart_balanco_data: string[];
}

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private apiUrl = '/api/dashboard/';

  constructor(private http: HttpClient) {}

  /**
   * Busca todos os dados necessários para o Dashboard.
   */
  getDashboardData(): Observable<DashboardData> {
    // A chamada do Interceptor garante que o token será enviado
    return this.http.get<DashboardData>(this.apiUrl);
  }
}
