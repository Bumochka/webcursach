import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Button } from '../../../shared/components/button/button';
import { MainInput } from '../../../shared/components/main-input/main-input';
import { AuthService } from '../../../shared/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [RouterLink, ReactiveFormsModule, MainInput, Button],
  templateUrl: './login.html',
  styleUrl: '../auth-styles.css',
})
export class Login implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  attentionMessage = signal('');
  successMessage = signal('');

  loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
  });

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('nowCanLogin') === 'true') {
      this.successMessage.set('Регистрация прошла успешно! Теперь вы можете войти.');
    }
  }

  emailError(): string {
    const control = this.loginForm.controls.email;
    if (control.hasError('required')) {
      return 'Введите почту';
    }
    if (control.hasError('email')) {
      return 'Неверный формат почты';
    }
    return '';
  }

  passwordError(): string {
    const control = this.loginForm.controls.password;
    if (control.hasError('required')) {
      return 'Введите пароль';
    }
    if (control.hasError('minlength')) {
      return 'Пароль должен быть не менее 6 символов';
    }
    return '';
  }

  onSubmit(): void {
    this.attentionMessage.set('');
    this.loginForm.markAllAsTouched();

    if (this.loginForm.invalid) {
      return;
    }

    this.authService
      .login({
        email: this.loginForm.controls.email.value.trim(),
        password: this.loginForm.controls.password.value,
      })
      .subscribe({
        next: (res) => {
          if (res.status === 200) {
            this.router.navigate(['/']);
          } else {
            this.attentionMessage.set(res.message);
          }
        },
        error: () => {
          this.attentionMessage.set('Ошибка соединения с сервером. Проверьте, запущен ли backend');
        },
      });
  }
}
