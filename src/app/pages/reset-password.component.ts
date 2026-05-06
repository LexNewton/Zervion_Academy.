import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { AppSettingsService } from '../services/app-settings.service';
import { MatIconModule } from '@angular/material/icon';
import { SweetAlertService } from '../services/sweet-alert.service';

@Component({
  selector: 'app-reset-password',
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
               <mat-icon class="text-4xl w-10 h-10">key</mat-icon>
             </div>
           }
          <h2 class="text-3xl font-extrabold text-zinc-900">Nueva Contraseña</h2>
          <p class="mt-2 text-sm text-zinc-600">
            Establece tu nueva contraseña de acceso.
          </p>
        </div>

        @if (errorMsg()) {
          <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2 text-sm">
            <mat-icon class="text-[20px] w-[20px] h-[20px]">error_outline</mat-icon>
            {{ errorMsg() }}
          </div>
        }

        @if (successMsg()) {
          <div class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2 text-sm">
            <mat-icon class="text-[20px] w-[20px] h-[20px]">check_circle_outline</mat-icon>
            {{ successMsg() }}
          </div>
          <p class="text-center text-sm text-zinc-600 mb-6">Serás redirigido al login en unos segundos...</p>
          <div class="text-center mt-6">
            <a routerLink="/login" class="text-purple-600 font-bold hover:underline">Ir al login ahora</a>
          </div>
        } @else {
          <form [formGroup]="resetForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <div>
              <label for="password" class="block text-sm font-medium text-zinc-700 mb-2">Nueva Contraseña</label>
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
                >
                  <mat-icon class="text-[20px] w-[20px] h-[20px]">
                    {{ showPassword() ? 'visibility_off' : 'visibility' }}
                  </mat-icon>
                </button>
              </div>
              <p class="mt-1 text-xs text-zinc-500">Mínimo 8 caracteres.</p>
            </div>

            <div>
              <label for="confirmPassword" class="block text-sm font-medium text-zinc-700 mb-2">Confirmar Contraseña</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <mat-icon class="text-zinc-400 text-[20px] w-[20px] h-[20px]">lock</mat-icon>
                </div>
                <input 
                  [type]="showConfirmPassword() ? 'text' : 'password'" 
                  id="confirmPassword" 
                  formControlName="confirmPassword" 
                  class="w-full pl-10 pr-12 py-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all" 
                  placeholder="••••••••"
                >
                <button 
                  type="button"
                  (click)="showConfirmPassword.set(!showConfirmPassword())"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-600 transition-colors"
                >
                  <mat-icon class="text-[20px] w-[20px] h-[20px]">
                    {{ showConfirmPassword() ? 'visibility_off' : 'visibility' }}
                  </mat-icon>
                </button>
              </div>
            </div>

            <button type="submit" [disabled]="resetForm.invalid || loading()" class="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-purple-300 transition-colors">
              @if (loading()) {
                Actualizando...
              } @else {
                Cambiar contraseña
              }
            </button>
          </form>
        }
      </div>
    </div>
  `
})
export class ResetPasswordComponent implements OnInit {
  fb = inject(FormBuilder);
  auth = inject(AuthService);
  route = inject(ActivatedRoute);
  router = inject(Router);
  settings = inject(AppSettingsService);
  swal = inject(SweetAlertService);

  resetForm = this.fb.group({
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]]
  }, {
    validators: (group: any) => {
      const pass = group.get('password').value;
      const confirm = group.get('confirmPassword').value;
      return pass === confirm ? null : { mismatch: true };
    }
  });

  errorMsg = signal('');
  successMsg = signal('');
  loading = signal(false);
  showPassword = signal(false);
  showConfirmPassword = signal(false);
  token = '';

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    if (!this.token) {
      this.errorMsg.set('Token de recuperación faltante o inválido.');
    }
  }

  async onSubmit() {
    if (this.resetForm.valid && this.token) {
      this.loading.set(true);
      this.errorMsg.set('');
      const password = this.resetForm.get('password')?.value;
      const res = await this.auth.resetPassword(this.token, password!);
      
      if (res.success) {
        this.successMsg.set(res.message || 'Contraseña actualizada.');
        this.swal.toast('Contraseña actualizada correctamente', 'success');
        setTimeout(() => this.router.navigate(['/login']), 3000);
      } else {
        this.errorMsg.set(res.message || 'Error al restablecer contraseña.');
        this.swal.toast(this.errorMsg(), 'error');
      }
      this.loading.set(false);
    }
  }
}
