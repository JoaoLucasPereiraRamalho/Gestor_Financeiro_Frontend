import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // ----------------------------------------------------
  // 1. ROTA PÚBLICA (LOGIN)
  // ----------------------------------------------------
  {
    path: 'login',
    // 🚨 AJUSTADO O CAMINHO E O NOME DO ARQUIVO
    loadComponent: () => import('./login/login').then((m) => m.LoginComponent),
  },

  // ----------------------------------------------------
  // 2. ROTAS PROTEGIDAS (CAN ACTIVATE)
  // ----------------------------------------------------
  {
    path: 'dashboard',
    // 🚨 AJUSTADO O CAMINHO E O NOME DO ARQUIVO
    loadComponent: () => import('./dashboard/dashboard').then((m) => m.DashboardComponent),
    canActivate: [authGuard],
  },

  // ROTAS DE TRANSAÇÕES
  {
    path: 'transacoes',
    loadComponent: () =>
      import('./transacao-list/transacao-list').then((m) => m.TransacaoListComponent),
    canActivate: [authGuard],
  },
  {
    path: 'adicionar-transacao',
    loadComponent: () =>
      import('./transacao-form/transacao-form').then((m) => m.TransacaoFormComponent),
    canActivate: [authGuard],
  },
  {
    path: 'editar-transacao/:id',
    loadComponent: () =>
      import('./transacao-form/transacao-form').then((m) => m.TransacaoFormComponent),
    canActivate: [authGuard],
  },

  // ROTAS DE CONTAS
  {
    path: 'contas',
    loadComponent: () => import('./conta-list/conta-list').then((m) => m.ContaListComponent),
    canActivate: [authGuard],
  },
  {
    path: 'adicionar-conta',
    loadComponent: () => import('./conta-form/conta-form').then((m) => m.ContaFormComponent),
    canActivate: [authGuard],
  },
  {
    path: 'editar-conta/:id',
    loadComponent: () => import('./conta-form/conta-form').then((m) => m.ContaFormComponent),
    canActivate: [authGuard],
  },

  // ROTAS DE CATEGORIAS
  {
    path: 'categorias',
    loadComponent: () =>
      import('./categoria-list/categoria-list').then((m) => m.CategoriaListComponent),
    canActivate: [authGuard],
  },
  {
    path: 'adicionar-categoria',
    loadComponent: () =>
      import('./categoria-form/categoria-form').then((m) => m.CategoriaFormComponent),
    canActivate: [authGuard],
  },
  {
    path: 'editar-categoria/:id',
    loadComponent: () =>
      import('./categoria-form/categoria-form').then((m) => m.CategoriaFormComponent),
    canActivate: [authGuard],
  },

  // ----------------------------------------------------
  // 3. ROTAS DEFAULT E WILDCARD
  // ----------------------------------------------------

  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: 'dashboard' },
];
