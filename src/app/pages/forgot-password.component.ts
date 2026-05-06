import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { AppSettingsService } from '../services/app-settings.service';
import { MatIconModule } from '@angular/material/icon';
import { SweetAlertService } from '../services/sweet-alert.service';

@Component({
  selector: 'app-forgot-password',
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
               <mat-icon class="text-4xl w-10 h-10">lock_open</mat-icon>
             </div>
           }
          <h2 class="text-3xl font-extrabold text-zinc-900">Recuperar Acceso</h2>
          <p class="mt-2 text-sm text-zinc-600">
            Ingresa tu correo y te enviaremos las instrucciones.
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
          <div class="text-center mt-6">
            <a routerLink="/login" class="text-purple-600 font-bold hover:underline">Volver al login</a>
          </div>
        } @else {
          <form [formGroup]="forgotForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <div>
              <label for="email" class="block text-sm font-medium text-zinc-700 mb-2">Correo Electrónico</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <mat-icon class="text-zinc-400 text-[20px] w-[20px] h-[20px]">email</mat-icon>
                </div>
                <input type="email" id="email" formControlName="email" class="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all" placeholder="ejemplo@correo.com">
              </div>
            </div>

            <button type="submit" [disabled]="forgotForm.invalid || loading()" class="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-purple-300 transition-colors">
              @if (loading()) {
                Procesando...
              } @else {
                Enviar instrucciones
              }
            </button>
          </form>

          <div class="mt-8 text-center text-sm text-zinc-600">
            ¿Recordaste tu contraseña? 
            <a routerLink="/login" class="font-bold text-purple-600 hover:text-purple-500">Inicia sesión</a>
          </div>
        }
      </div>
    </div>
  `
})
export class ForgotPasswordComponent {
  fb = inject(FormBuilder);
  auth = inject(AuthService);
  settings = inject(AppSettingsService);
  swal = inject(SweetAlertService);

  forgotForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  errorMsg = signal('');
  successMsg = signal('');
  loading = signal(false);

  async onSubmit() {
    if (this.forgotForm.valid) {
      this.loading.set(true);
      this.errorMsg.set('');
      const { email } = this.forgotForm.value;
      const res = await this.auth.forgotPassword(email!);
      
      if (res.success) {
        this.successMsg.set(res.message || 'Instrucciones enviadas.');
        this.swal.toast('Instrucciones enviadas a tu correo', 'success');
      } else {
        this.errorMsg.set(res.message || 'Ocurrió un error.');
        this.swal.toast(this.errorMsg(), 'error');
      }
      this.loading.set(false);
    }
  }
}
