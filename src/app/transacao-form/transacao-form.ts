import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router'; // 🚨 Importe o Router
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';

// Imports dos Services e Interfaces
import { Categoria, CategoriaService } from '../services/categoria.service';
import { Conta, ContaService } from '../services/conta.service';
import { TransacaoService, Transacao, TransacaoDTO } from '../services/transacao.service';

@Component({
  selector: 'app-transacao-form',
  standalone: true,
  // 🚨 Imports necessários para o Standalone Component
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './transacao-form.html', // (Ajuste o nome do seu arquivo HTML aqui, se for diferente)
  styleUrls: ['./transacao-form.scss'],
})
export class TransacaoFormComponent implements OnInit {
  transacaoForm!: FormGroup;
  isEditMode: boolean = false;
  transacaoId: number | null = null;
  isLoading: boolean = false;

  // 🚨 PROPRIEDADES AUSENTES (TS2339 resolvido)
  nonFieldErrors: string[] = [];
  contasDisponiveis: Conta[] = [];
  categoriasDisponiveis: Categoria[] = [];

  tiposTransacao = [
    { value: 'RECEITA', label: 'Receita' },
    { value: 'DESPESA', label: 'Despesa' },
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router, // 🚨 Router injetado para redirecionamento
    private transacaoService: TransacaoService,
    private contaService: ContaService,
    private categoriaService: CategoriaService
  ) {}

  ngOnInit(): void {
    this.initializeForm();

    this.loadExternalData();

    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.transacaoId = +id;
        this.isEditMode = true;
        // O carregamento de dados da transação é feito após o carregamento dos dados externos
      } else {
        this.isLoading = false;
      }
    });
  }

  // -----------------------------------------------------
  // 🧠 FUNÇÕES DE INICIALIZAÇÃO E CARREGAMENTO
  // -----------------------------------------------------

  initializeForm(): void {
    this.transacaoForm = this.fb.group({
      data: [this.getCurrentDate(), Validators.required],
      descricao: ['', Validators.required],
      valor: [null, [Validators.required, Validators.min(0.01)]],
      tipo: ['DESPESA', Validators.required],
      conta: [null, Validators.required],
      categoria: [null],
      efetivada: [false],
    });
  }

  getCurrentDate(): string {
    // Formato YYYY-MM-DD para input type="date"
    return new Date().toISOString().substring(0, 10);
  }

  loadExternalData(): void {
    // É recomendável usar forkJoin para buscar dados paralelos,
    // mas usaremos subscrevendo-os separadamente por simplicidade.

    this.contaService.getContas().subscribe((response) => {
      this.contasDisponiveis = response;
      // Tenta carregar a transação se estiver em modo de edição
      if (this.isEditMode && this.transacaoId) {
        this.loadTransacao(this.transacaoId);
      }
    });

    this.categoriaService.getCategorias().subscribe((response) => {
      this.categoriasDisponiveis = response;
    });
  }

  loadTransacao(id: number): void {
    this.isLoading = true;
    this.transacaoService.getTransacao(id).subscribe({
      next: (transacao: Transacao) => {
        // Popula o formulário. O campo 'data' precisa estar no formato yyyy-MM-dd.
        this.transacaoForm.patchValue({
          data: transacao.data,
          descricao: transacao.descricao,
          valor: Number(transacao.valor),
          tipo: transacao.tipo,
          conta: transacao.conta,
          categoria: transacao.categoria,
          efetivada: transacao.efetivada,
        });
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar transação para edição:', error);
        this.isLoading = false;
      },
    });
  }

  // -----------------------------------------------------
  // 💾 FUNÇÃO DE SALVAMENTO (POST ou PUT)
  // -----------------------------------------------------

  onSubmit(): void {
    this.nonFieldErrors = [];
    if (this.transacaoForm.invalid) {
      this.transacaoForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const raw = this.transacaoForm.value;
    const transacaoData: TransacaoDTO = {
      ...raw,
      valor: String(raw.valor),
    };
    let request$: Observable<Transacao>;

    if (this.isEditMode && this.transacaoId) {
      // MODO EDIÇÃO: Chama PUT
      request$ = this.transacaoService.updateTransacao(this.transacaoId, transacaoData);
    } else {
      // MODO CRIAÇÃO: Chama POST
      request$ = this.transacaoService.createTransacao(transacaoData);
    }

    request$.subscribe({
      next: () => {
        this.isLoading = false;
        // Redireciona de volta para a lista (extrato)
        this.router.navigate(['/transacoes']);
      },
      error: (error) => {
        console.error('Erro ao salvar transação:', error);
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
