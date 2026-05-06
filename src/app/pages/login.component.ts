import { Component, inject, signal, OnDestroy } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { AppSettingsService } from '../services/app-settings.service';
import { MatIconModule } from '@angular/material/icon';
import { SweetAlertService } from '../services/sweet-alert.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, MatIconModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-zinc-50 py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full bg-white p-10 rounded-3xl shadow-xl border border-zinc-100">
        
        <div class="text-center mb-10">
           @if (settings.siteLogo()) {
             <img [src]="settings.siteLogo()" alt="Logo" class="mx-auto h-20 max-w-[200px] object-contain mb-4">
           } @else {
             <div class="w-16 h-16 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
               <mat-icon class="text-4xl w-10 h-10">school</mat-icon>
             </div>
           }
          <h2 class="text-3xl font-extrabold text-zinc-900">Bienvenido de nuevo</h2>
          <p class="mt-2 text-sm text-zinc-600">
            Ingresa a tu aula virtual de {{ settings.siteName() }}
          </p>
        </div>

        @if (errorMsg) {
          <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2 text-sm">
            <mat-icon class="text-[20px] w-[20px] h-[20px]">error_outline</mat-icon>
            <span class="flex-1">{{ errorMsg }}</span>
          </div>
        }

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <div>
            <label for="email" class="block text-sm font-medium text-zinc-700 mb-2">Correo Electrónico</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <mat-icon class="text-zinc-400 text-[20px] w-[20px] h-[20px]">email</mat-icon>
              </div>
              <input type="email" id="email" formControlName="email" class="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all" placeholder="ejemplo@correo.com">
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between mb-2">
              <label for="password" class="block text-sm font-medium text-zinc-700">Contraseña</label>
              <a routerLink="/forgot-password" class="text-sm font-medium text-purple-600 hover:text-purple-500 cursor-pointer">¿Olvidaste tu contraseña?</a>
            </div>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <mat-icon class="text-zinc-400 text-[20px] w-[20px] h-[20px]">lock</mat-icon>
              </div>
              <input 
                [type]="showPassword() ? 'text' : 'password'" 
                id="password" 
                formControlName="password" 
                class="w-full pl-10 pr-12 py-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all" 
                placeholder="••••••••"
              >
              <button 
                type="button"
                (click)="showPassword.set(!showPassword())"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-600 transition-colors"
                aria-label="Toggle password visibility"
              >
                <mat-icon class="text-[20px] w-[20px] h-[20px]">
                  {{ showPassword() ? 'visibility_off' : 'visibility' }}
                </mat-icon>
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            [disabled]="loginForm.invalid || lockoutSeconds() > 0" 
            class="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-zinc-300 disabled:cursor-not-allowed transition-all"
          >
            @if (lockoutSeconds() > 0) {
              Intenta nuevamente en {{ formatSeconds(lockoutSeconds()) }}
            } @else {
              Iniciar Sesión
            }
          </button>
        </form>

        <div class="mt-8 text-center text-sm text-zinc-600">
          ¿No tienes una cuenta? 
          <a routerLink="/register" class="font-bold text-purple-600 hover:text-purple-500">Regístrate aquí</a>
        </div>
        
        <div class="mt-6 pt-6 border-t border-zinc-100 text-center text-xs text-zinc-400">
          <p>Para pruebas (Admin): admin&#64;zervion.com / Admin12345</p>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent implements OnDestroy {
  fb = inject(FormBuilder);
  auth = inject(AuthService);
  router = inject(Router);
  settings = inject(AppSettingsService);
  swal = inject(SweetAlertService);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  errorMsg = '';
  showPassword = signal(false);
  lockoutSeconds = signal(0);
  timerInterval: any;

  ngOnDestroy() {
    this.clearTimer();
  }

  clearTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  startCountdown(seconds: number) {
    this.clearTimer();
    this.lockoutSeconds.set(seconds);
    this.timerInterval = setInterval(() => {
      this.lockoutSeconds.update(s => s > 0 ? s - 1 : 0);
      if (this.lockoutSeconds() === 0) {
        this.clearTimer();
      }
    }, 1000);
  }

  formatSeconds(seconds: number): string {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  }

  async onSubmit() {
    if (this.loginForm.valid && this.lockoutSeconds() === 0) {
      const { email, password } = this.loginForm.value;
      const res = await this.auth.login(email!, password!);
      
      if (res.success) {
        this.swal.toast('Sesión iniciada correctamente', 'success');
        const user = this.auth.currentUser();
        if (user?.role === 'admin') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/profile']);
        }
      } else {
        this.errorMsg = res.message || 'Credenciales inválidas.';
        this.swal.toast(this.errorMsg, 'error');
        
        if (res.lockoutRemainingSeconds) {
          this.startCountdown(res.lockoutRemainingSeconds);
        } else if (this.errorMsg.includes('bloqueado') || res.remainingAttempts === 0) {
          this.startCountdown(180); // 3 minutes lockout
        }
      }
    }
  }
}

