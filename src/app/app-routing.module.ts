import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Precisamos criar estes componentes (usando ng g c <nome>)
// import { DashboardComponent } from './dashboard/dashboard.component';
// import { ExtratoComponent } from './extrato/extrato.component';
// import { LoginComponent } from './login/login.component';
// ... e assim por diante

const routes: Routes = [
  // Rotas de Conteúdo
  // { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  // { path: 'extrato', component: ExtratoComponent, canActivate: [AuthGuard] },
  // { path: 'contas', component: ListaContasComponent, canActivate: [AuthGuard] },
  // { path: 'categorias', component: ListaCategoriasComponent, canActivate: [AuthGuard] },
  // { path: 'nova-transacao', component: NovaTransacaoComponent, canActivate: [AuthGuard] },

  // Rotas de Autenticação
  // { path: 'login', component: LoginComponent },

  // Redirecionamento da URL raiz (/) para o Dashboard (ou Login se não estiver logado)
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },

  // Rota 404 (Wildcard)
  // { path: '**', component: NotFoundComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
