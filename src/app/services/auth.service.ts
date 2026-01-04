import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common'; // Importa a função de checagem de plataforma
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { Router } from '@angular/router';

// Interfaces DTOs (Data Transfer Objects)
interface LoginPayload {
  username: string;
  password: string;
}

interface JwtResponse {
  access: string;
  refresh?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private tokenUrl = '/api/token/';
  private tokenRefreshUrl = '/api/token/refresh/';

  private _isLoggedIn: BehaviorSubject<boolean>;
  public isLoggedIn$: Observable<boolean>;

  // 1. Apenas declara a propriedade, sem inicializar
  private isBrowser: boolean;

  // 2. Injeta o PLATFORM_ID (necessário para checar o ambiente Node/Browser)
  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    // 3. CORREÇÃO: Inicializa isBrowser AQUI, após as injeções
    this.isBrowser = isPlatformBrowser(this.platformId);

    // 4. Inicializa o BehaviorSubject usando a checagem segura
    this._isLoggedIn = new BehaviorSubject<boolean>(this.hasToken());
    this.isLoggedIn$ = this._isLoggedIn.asObservable();
  }

  // --- MÉTODOS DE CHECAGEM DE PLATAFORMA ---

  private hasToken(): boolean {
    // A propriedade this.isBrowser agora está segura
    if (this.isBrowser) {
      return !!localStorage.getItem('access_token');
    }
    return false;
  }

  // --- MÉTODOS DE AUTENTICAÇÃO ---

  /**
   * Faz login usando o endpoint /api/token/ do Django (SimpleJWT)
   * Armazena `access` e `refresh` no localStorage.
   */
  login(payload: LoginPayload): Observable<JwtResponse> {
    return this.http.post<JwtResponse>(this.tokenUrl, payload).pipe(
      tap((response) => {
        if (this.isBrowser) {
          if (response.access) {
            localStorage.setItem('access_token', response.access);
          }
          if (response.refresh) {
            localStorage.setItem('refresh_token', response.refresh);
          }
          this._isLoggedIn.next(true);
        }
      })
    );
  }

  logout(): void {
    if (this.isBrowser) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      this._isLoggedIn.next(false);
      this.router.navigate(['/login']);
    }
  }

  getToken(): string | null {
    if (this.isBrowser) {
      return localStorage.getItem('access_token');
    }
    return null;
  }

  getRefreshToken(): string | null {
    if (this.isBrowser) {
      return localStorage.getItem('refresh_token');
    }
    return null;
  }

  setAccessToken(token: string) {
    if (this.isBrowser) {
      localStorage.setItem('access_token', token);
      this._isLoggedIn.next(true);
    }
  }

  /**
   * Tenta obter um novo access token usando o refresh token.
   */
  refreshAccessToken() {
    const refresh = this.getRefreshToken();
    if (!refresh) throw new Error('No refresh token');
    return this.http.post<{ access: string }>(this.tokenRefreshUrl, { refresh }).pipe(
      tap((res) => {
        if (res.access) {
          this.setAccessToken(res.access);
        }
      })
    );
  }
}
