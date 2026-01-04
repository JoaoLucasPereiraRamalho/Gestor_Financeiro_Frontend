import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
// import { HttpClient } from '@angular/common/http';

// Interface para o modelo de dados que virá do Django (API)
interface Categoria {
  id: number;
  nome: string;
}

@Component({
  selector: 'app-categoria-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterModule],
  templateUrl: './categoria-form.html',
  styleUrls: ['./categoria-form.scss'],
})
export class CategoriaFormComponent implements OnInit {
  // Variáveis de estado
  isEditMode: boolean = false;
  categoriaId: number | null = null;
  categoriaForm!: FormGroup;
  nonFieldErrors: string[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router // private http: HttpClient,
  ) {}

  ngOnInit(): void {
    // 1. Inicializa o Reactive Form
    this.initForm();

    // 2. Checa se estamos em modo de Edição
    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id');
      if (idParam) {
        this.isEditMode = true;
        this.categoriaId = +idParam;
        this.loadCategoriaData(this.categoriaId); // Carrega dados para edição
      }
    });
  }

  initForm(): void {
    // Definimos o único campo e a regra de validação
    this.categoriaForm = this.fb.group({
      nome: ['', [Validators.required, Validators.maxLength(100)]],
    });
  }

  loadCategoriaData(id: number): void {
    // *******************************************************************
    // ESTA PARTE SERÁ UMA CHAMADA HTTP (GET) PARA O ENDPOINT DO DJANGO (API)
    // Ex: this.http.get<Categoria>(`/api/categorias/${id}/`).subscribe(categoria => { ... });
    // *******************************************************************

    // Simulação de carregamento de dados para edição:
    const categoriaFicticia: Categoria = {
      id: id,
      nome: 'Transporte (Editado)',
    };

    // Preenche o formulário com os dados recebidos da API
    this.categoriaForm.patchValue({
      nome: categoriaFicticia.nome,
    });
  }

  onSubmit(): void {
    this.nonFieldErrors = [];

    if (this.categoriaForm.invalid) {
      this.categoriaForm.markAllAsTouched();
      return;
    }

    const formData = this.categoriaForm.value;

    if (this.isEditMode) {
      // *******************************************************************
      // EDIÇÃO: CHAMADA HTTP (PUT/PATCH) para `/api/categorias/${this.categoriaId}/`
      // *******************************************************************
      console.log('Dados para Edição:', formData, 'ID:', this.categoriaId);
      // Simulação de sucesso: this.router.navigate(['/categorias']);
    } else {
      // *******************************************************************
      // CRIAÇÃO: CHAMADA HTTP (POST) para `/api/categorias/`
      // *******************************************************************
      console.log('Dados para Criação:', formData);
      // Simulação de sucesso: this.router.navigate(['/categorias']);
    }

    // Exemplo de como um erro de validação do Django seria exibido:
    // this.nonFieldErrors.push('Erro: Nome de categoria já existe.');
  }
}
