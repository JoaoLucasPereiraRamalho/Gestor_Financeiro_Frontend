import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

/**
 * Guarda Funcional de Autenticação.
 * Verifica se o usuário tem um token de autenticação no localStorage.
 * Se não tiver, redireciona para a página de login.
 */
export const authGuard: CanActivateFn = (route, state) => {
  // Injeta o AuthService e o Router
  const authService = inject(AuthService);
  const router = inject(Router);

  // Verifica se o token existe
  if (authService.getToken()) {
    // Se o token existe, permite a navegação para a rota.
    return true;
  } else {
    // Se o token não existe, redireciona para a rota de login.
    router.navigate(['/login']);
    return false;
  }
};
