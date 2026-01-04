import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  errorMessage: string | null = null;
  isLoading: boolean = false;

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  onSubmit(): void {
    this.errorMessage = null;
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const payload = this.loginForm.value;

    this.authService.login(payload).subscribe({
      next: () => {
        // Sucesso: Redireciona para o Dashboard
        this.isLoading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        // Falha: Exibe mensagem de erro
        this.isLoading = false;
        // Dependendo da resposta da API do Django, ajuste a mensagem:
        this.errorMessage = 'Credenciais inválidas. Verifique seu usuário e senha.';
        console.error('Erro de Login:', err);
      },
    });
  }
}
