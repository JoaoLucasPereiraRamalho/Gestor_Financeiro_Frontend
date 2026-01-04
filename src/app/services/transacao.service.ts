import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// --- INTERFACES ---
// Estrutura completa (para leitura)
export interface Transacao {
  id: number;
  data: string;
  descricao: string;
  valor: string;
  tipo: 'RECEITA' | 'DESPESA';
  tipoDisplay: string;
  conta: number; // ID da Conta
  contaNome: string; // Nome da Conta (campo read_only)
  categoria: number | null; // ID da Categoria
  categoriaNome: string | null; // Nome da Categoria (campo read_only)
  efetivada: boolean;
}

// Estrutura de DADOS para CRIAÇÃO/EDIÇÃO (Data Transfer Object - DTO)
// Deve corresponder exatamente ao que o Django espera no POST/PUT
export interface TransacaoDTO {
  data: string;
  descricao: string;
  valor: string;
  tipo: 'RECEITA' | 'DESPESA';
  conta: number;
  categoria: number | null;
  efetivada: boolean;
}

export interface PaginatedTransacoes {
  count: number;
  next: string | null;
  previous: string | null;
  results: Transacao[];
}

@Injectable({
  providedIn: 'root',
})
export class TransacaoService {
  private apiUrl = '/api/transacoes/';

  constructor(private http: HttpClient) {}

  // --- MÉTODOS DE BUSCA (READ) ---

  /**
   * Busca a lista de transações com paginação. (Mantido)
   */
  getTransacoes(page: number = 1): Observable<PaginatedTransacoes> {
    let params = new HttpParams().set('page', page.toString());
    return this.http.get<PaginatedTransacoes>(this.apiUrl, { params });
  }

  /**
   * Busca uma única transação pelo ID (necessário para o modo de EDIÇÃO).
   */
  getTransacao(id: number): Observable<Transacao> {
    return this.http.get<Transacao>(`${this.apiUrl}${id}/`);
  }

  // --- MÉTODOS DE MANIPULAÇÃO (CREATE, UPDATE, DELETE) ---

  /**
   * Cria uma nova transação. (CREATE / POST)
   */
  createTransacao(transacaoData: TransacaoDTO): Observable<Transacao> {
    return this.http.post<Transacao>(this.apiUrl, transacaoData);
  }

  /**
   * Atualiza uma transação existente. (UPDATE / PUT)
   */
  updateTransacao(id: number, transacaoData: TransacaoDTO): Observable<Transacao> {
    return this.http.put<Transacao>(`${this.apiUrl}${id}/`, transacaoData);
  }

  /**
   * Exclui uma transação pelo ID. (DELETE)
   */
  deleteTransacao(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}${id}/`);
  }
}
