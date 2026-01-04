import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// --- INTERFACES ---

// Estrutura de Leitura (recebida do Django)
export interface Conta {
  id: number;
  nome: string;
  tipo: string;
  tipoDisplay: string; // Campo calculado no Serializer do Django
  saldoInicial: string; // DecimalField enviado como string pelo backend
  dataCriacao: string;
}

// Estrutura de Envio de Dados (DTO para POST/PUT)
export interface ContaDTO {
  nome: string;
  tipo: string; // 'CC', 'PO', etc.
  saldoInicial: string; // DecimalField sent as string
}

// O endpoint de Contas retorna uma lista simples
export interface PaginatedContas {
  // Mantido para compatibilidade (não usado atualmente)
  // Prefer use getContas() que retorna Conta[]
}

@Injectable({
  providedIn: 'root',
})
export class ContaService {
  private apiUrl = '/api/contas/';

  constructor(private http: HttpClient) {}

  // --- MÉTODOS DE BUSCA (READ) ---

  /**
   * Busca a lista de contas (para ContaListComponent).
   * O endpoint do Django retorna um array simples de contas.
   */
  getContas(): Observable<Conta[]> {
    return this.http.get<Conta[]>(this.apiUrl);
  }

  /**
   * Busca uma única conta pelo ID (para ContaFormComponent em modo Edição).
   */
  getConta(id: number): Observable<Conta> {
    return this.http.get<Conta>(`${this.apiUrl}${id}/`);
  }

  // --- MÉTODOS DE MANIPULAÇÃO (CREATE, UPDATE, DELETE) ---

  /**
   * Cria uma nova conta. (POST)
   */
  createConta(contaData: ContaDTO): Observable<Conta> {
    return this.http.post<Conta>(this.apiUrl, contaData);
  }

  /**
   * Atualiza uma conta existente. (PUT)
   */
  updateConta(id: number, contaData: ContaDTO): Observable<Conta> {
    return this.http.put<Conta>(`${this.apiUrl}${id}/`, contaData);
  }

  /**
   * Exclui uma conta. (DELETE)
   */
  deleteConta(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}${id}/`);
  }
}
