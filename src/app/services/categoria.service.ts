import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interface que corresponde à estrutura do JSON que o Serializer do Django retorna
export interface Categoria {
  id: number;
  nome: string;
  // user: number; // O ID do usuário pode estar presente, mas não é estritamente necessário no frontend
}

@Injectable({
  providedIn: 'root',
})
export class CategoriaService {
  // A URL base para o endpoint das Categorias no Django
  private apiUrl = '/api/categorias/';

  // Injetamos o HttpClient
  constructor(private http: HttpClient) {}

  /**
   * Busca a lista de categorias no endpoint da API.
   * O endpoint retorna uma lista simples de objetos Categoria.
   */
  getCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(this.apiUrl);
  }
}
