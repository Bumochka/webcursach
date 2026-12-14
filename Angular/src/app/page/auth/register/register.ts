import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap, timer } from 'rxjs';
import { Button } from '../../../shared/components/button/button';
import { MainInput } from '../../../shared/components/main-input/main-input';
import { AuthService } from '../../../shared/services/auth.service';
import { HTTPService } from '../../../shared/services/http.service';

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;
  if (password && confirmPassword && password !== confirmPassword) {
    return { passwordsMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-register',
  imports: [MainInput, ReactiveFormsModule, RouterLink, Button],
  templateUrl: './register.html',
  styleUrl: '../auth-styles.css',
})
export class Register {
  private authService = inject(AuthService);
  private httpService = inject(HTTPService);
  private router = inject(Router);

  errorMessage = signal('');

  registerForm = new FormGroup(
    {
      name: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(2)],
      }),
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
        asyncValidators: [this.emailTakenValidator()],
      }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(6)],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      agree: new FormControl(false, {
        nonNullable: true,
        validators: [Validators.requiredTrue],
      }),
    },
    { validators: passwordsMatchValidator },
  );

  private formStatus = toSignal(this.registerForm.statusChanges);

  private emailTakenValidator(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      const email = String(control.value ?? '').trim();
      if (!email) {
        return of(null);
      }
      return timer(350).pipe(
        switchMap(() => this.httpService.checkEmail(email)),
        map((res) => (res.exists ? { emailTaken: true } : null)),
        catchError(() => of(null)),
      );
    };
  }

  nameError(): string {
    const control = this.registerForm.controls.name;
    if (control.hasError('required')) {
      return 'Введите имя';
    }
    if (control.hasError('minlength')) {
      return 'Имя должно быть не короче 2 символов';
    }
    return '';
  }

  emailError(): string {
    this.formStatus();
    const control = this.registerForm.controls.email;
    if (control.hasError('required')) {
      return 'Введите почту';
    }
    if (control.hasError('email')) {
      return 'Неверный формат почты';
    }
    if (control.hasError('emailTaken')) {
      return 'Этот email уже занят';
    }
    return '';
  }

  passwordError(): string {
    const control = this.registerForm.controls.password;
    if (control.hasError('required')) {
      return 'Введите пароль';
    }
    if (control.hasError('minlength')) {
      return 'Пароль должен быть не менее 6 символов';
    }
    return '';
  }

  confirmPasswordError(): string {
    const control = this.registerForm.controls.confirmPassword;
    if (control.hasError('required')) {
      return 'Подтвердите пароль';
    }
    if (this.registerForm.hasError('passwordsMismatch')) {
      return 'Пароли не совпадают';
    }
    return '';
  }

  onSubmit(): void {
    this.errorMessage.set('');
    this.registerForm.markAllAsTouched();

    if (this.registerForm.invalid || this.registerForm.pending) {
      return;
    }

    this.authService
      .register({
        name: this.registerForm.controls.name.value.trim(),
        email: this.registerForm.controls.email.value.trim(),
        password: this.registerForm.controls.password.value,
      })
      .subscribe({
        next: (res) => {
          if (res.status === 200) {
            this.router.navigate(['/login'], { queryParams: { nowCanLogin: true } });
          } else {
            this.errorMessage.set(res.message);
          }
        },
        error: () => {
          this.errorMessage.set('Ошибка соединения с сервером. Проверьте, запущен ли backend');
        },
      });
  }
}
