import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Necessário para *ngIf, *ngFor
import { RouterModule, Router, RouterOutlet } from '@angular/router'; // Necessário para [routerLink] e <router-outlet>
import { ConfirmationComponent, ConfirmationService } from './core/confirmation';
import { AuthService } from './services/auth.service';
// Importa o serviço e o componente visual do modal

// Interface para garantir a tipagem do objeto de opções que vem do serviço
interface ModalOptions {
  title?: string;
  message?: string;
  itemDescription?: string | null;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, // Permite *ngIf e *ngFor
    RouterModule, // Permite [routerLink]
    RouterOutlet, // Permite a tag <router-outlet>
    ConfirmationComponent, // O componente do modal
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'], // Certifique-se que este arquivo CSS existe
})
export class AppComponent implements OnInit {
  // Variáveis para Lógica da Navbar e Modal
  isLoggedIn: boolean = false;
  username: string = 'Usuário Padrão';
  isModalOpen: boolean = false;
  modalTitle: string = '';
  modalMessage: string = '';
  modalItemDescription: string | null = null;

  constructor(
    private confirmationService: ConfirmationService,
    private authService: AuthService,
    private router: Router // Injeção do Router
  ) {}

  ngOnInit(): void {
    // Subscreve ao status de login para controlar a Navbar
    this.authService.isLoggedIn$.subscribe((isLogged) => {
      this.isLoggedIn = isLogged;
      // Lógica de nome de usuário (adapte conforme seu backend)
      if (isLogged) {
        this.username = 'Usuário Logado';
      }
    });

    // Subscreve para abrir o modal de confirmação
    this.confirmationService.confirmationRequest$.subscribe((options: ModalOptions) => {
      this.isModalOpen = true;
      this.modalTitle = options.title || 'Confirmação Necessária';
      this.modalMessage = options.message || 'Tem certeza que deseja continuar?';
      this.modalItemDescription = options.itemDescription || null;
    });
  }

  // MÉTODOS DA NAVBAR
  logout(): void {
    this.authService.logout(); // Chama a lógica de logout do serviço
  }

  // MÉTODOS DE CONTROLE DO MODAL (Chamados pelo app.component.html)

  // Renomeado para onConfirm() para corresponder ao HTML
  onConfirm(): void {
    this.isModalOpen = false;
    this.confirmationService.confirm();
  }

  // Renomeado para onCancel() para corresponder ao HTML
  onCancel(): void {
    this.isModalOpen = false;
    this.confirmationService.cancel();
  }
}
