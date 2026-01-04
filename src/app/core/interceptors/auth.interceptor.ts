import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError, tap } from 'rxjs';
import { AuthService } from '../../services/auth.service';

/**
 * Interceptor que adiciona o token JWT de autenticação
 * a todas as requisições HTTP enviadas para o backend do Django.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const authToken = authService.getToken();

  let authReq = req;
  console.log(
    '[HTTP] sending',
    req.method,
    req.urlWithParams,
    authToken ? '(with auth)' : '(no auth)'
  );

  // Para desenvolvimento local: redireciona qualquer /api/ para o backend Django em :8000
  // Isso evita problemas com proxy.conf.json faltando enquanto testamos.
  const startsWithApi = authReq.url.startsWith('/api/');
  if (startsWithApi) {
    const target = `http://localhost:8000${authReq.url}`;
    console.log('[HTTP] rewriting URL', authReq.url, '->', target);
    authReq = authReq.clone({
      url: target,
      setHeaders: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    });
  } else if (authToken) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${authToken}`,
      },
    });
  }

  return next(authReq).pipe(
    // Log de respostas bem-sucedidas
    tap((event: any) => {
      if (event && event.status) {
        console.log('[HTTP] response', event.status, req.method, req.urlWithParams);
      }
    }),
    // Nota: mantemos catchError para refresh automático
    catchError((err: any) => {
      console.warn('[HTTP] error', err?.status, req.method, req.urlWithParams);
      // Se for 401, tentamos um refresh do access token (se houver refresh)
      if (err && err.status === 401 && authService.getRefreshToken()) {
        // Evita loop infinito ao chamar o refresh endpoint
        if (req.url.endsWith('/api/token/refresh/') || req.url.endsWith('/api/token/')) {
          authService.logout();
          return throwError(() => err);
        }

        return authService.refreshAccessToken().pipe(
          switchMap(() => {
            const newToken = authService.getToken();
            const retryReq = req.clone({
              setHeaders: {
                Authorization: `Bearer ${newToken}`,
              },
            });
            return next(retryReq);
          }),
          catchError((refreshErr) => {
            authService.logout();
            return throwError(() => refreshErr);
          })
        );
      }

      return throwError(() => err);
    })
  );
};
