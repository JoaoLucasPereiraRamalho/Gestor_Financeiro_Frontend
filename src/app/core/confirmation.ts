// src/app/core/confirmation.ts

import { Injectable, Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { CommonModule } from '@angular/common';

// --- 1. INTERFACE DE OPÇÕES (Compartilhada) ---
interface ConfirmationOptions {
  title?: string;
  message?: string;
  itemDescription?: string | null;
}

// --- 2. DEFINIÇÃO DO SERVIÇO (@Injectable) ---
@Injectable({
  providedIn: 'root',
})
export class ConfirmationService {
  private confirmationRequest = new Subject<ConfirmationOptions>();
  private confirmationResult = new Subject<boolean>();

  confirmationRequest$ = this.confirmationRequest.asObservable();
  confirmationResult$ = this.confirmationResult.asObservable();

  constructor() {}

  open(options: ConfirmationOptions = {}): Observable<boolean> {
    this.confirmationRequest.next(options);
    return this.confirmationResult$.pipe(take(1));
  }

  confirm(): void {
    this.confirmationResult.next(true);
  }

  cancel(): void {
    this.confirmationResult.next(false);
  }
}

// --- 3. DEFINIÇÃO DO COMPONENTE VISUAL (@Component) ---
@Component({
  selector: 'app-confirmation',
  standalone: true, // 👈 Corrige o erro NG2012
  imports: [CommonModule],
  // 🚨 ATENÇÃO: Você precisa criar estes arquivos HTML/CSS no mesmo diretório!
  templateUrl: './confirmation.html',
  styleUrls: ['./confirmation.scss'],
})
export class ConfirmationComponent implements OnInit {
  // Adicionando OnInit

  @Input() isOpen: boolean = false;
  @Input() title: string = 'Confirmação de Ação';
  @Input() message: string = 'Você tem certeza que deseja executar esta ação?';
  @Input() itemDescription: string | null = null;

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  ngOnInit(): void {
    // Inicialização do componente (vazio)
  }

  onConfirm(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
