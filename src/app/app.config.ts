import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
// 🚨 Mantenha este import, se ele existir
// import { provideForms } from '@angular/forms';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),

    provideHttpClient(withInterceptors([authInterceptor])),

    // 🚫 REMOVER ISTO! CAUSA O ERRO DE EXECUÇÃO NO NAVEGADOR
    // provideForms()
  ],
};
