import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs'; // Necessário para usar Observables
// 🚨 Importa o serviço e as interfaces de dados
import { ContaService, Conta, ContaDTO } from '../services/conta.service';

@Component({
  selector: 'app-conta-form',
  standalone: true,
  // Adiciona ReactiveFormsModule, CommonModule e RouterModule aos imports
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  // Ajustado o nome do template e estilo para o padrão gerado pelo CLI
  templateUrl: './conta-form.html',
  styleUrls: ['./conta-form.scss'],
})
export class ContaFormComponent implements OnInit {
  contaForm!: FormGroup;
  isEditMode: boolean = false;
  contaId: number | null = null;
  isLoading: boolean = false;
  nonFieldErrors: string[] = []; // Para erros gerais da API

  // Tipos de conta (devem refletir as choices do Django)
  tiposConta = [
    { value: 'CC', label: 'Conta Corrente' },
    { value: 'PO', label: 'Poupança' },
    { value: 'CX', label: 'Caixa/Dinheiro' },
    { value: 'IV', label: 'Investimento' },
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private contaService: ContaService // 🚨 Serviço injetado
  ) {}

  // 🚨 OBRIGATÓRIO: Implementação do método da interface OnInit
  ngOnInit(): void {
    this.initializeForm();

    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.contaId = +id;
        this.isEditMode = true;
        this.loadConta(this.contaId);
      }
    });
  }

  initializeForm(): void {
    this.contaForm = this.fb.group({
      nome: ['', Validators.required],
      tipo: [this.tiposConta[0].value, Validators.required],
      saldoInicial: [0.0, [Validators.required, Validators.min(0)]],
    });
  }

  loadConta(id: number): void {
    this.isLoading = true;
    this.contaService.getConta(id).subscribe({
      next: (conta: Conta) => {
        this.contaForm.patchValue({
          nome: conta.nome,
          tipo: conta.tipo,
          saldoInicial: conta.saldoInicial,
        });
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar conta para edição:', error);
        this.isLoading = false;
        // Lidar com o erro
      },
    });
  }

  onSubmit(): void {
    this.nonFieldErrors = [];
    if (this.contaForm.invalid) {
      this.contaForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const contaDataRaw = this.contaForm.value;
    const contaData: ContaDTO = {
      nome: contaDataRaw.nome,
      tipo: contaDataRaw.tipo,
      saldoInicial: String(contaDataRaw.saldoInicial),
    };
    let request$: Observable<Conta>;

    if (this.isEditMode && this.contaId) {
      // MODO EDIÇÃO: Chama PUT
      request$ = this.contaService.updateConta(this.contaId, contaData);
    } else {
      // MODO CRIAÇÃO: Chama POST
      request$ = this.contaService.createConta(contaData);
    }

    request$.subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/contas']);
      },
      error: (error) => {
        console.error('Erro ao salvar conta:', error);
        this.isLoading = false;
        // Tenta extrair a mensagem de erro da API
        if (error.error && error.error.detail) {
          this.nonFieldErrors.push(error.error.detail);
        } else {
          this.nonFieldErrors.push('Ocorreu um erro ao salvar os dados.');
        }
      },
    });
  }
}
