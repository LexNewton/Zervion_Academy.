import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { CourseService } from '../services/course.service';
import { AppSettingsService } from '../services/app-settings.service';
import { MatIconModule } from '@angular/material/icon';
import { SweetAlertService } from '../services/sweet-alert.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, MatIconModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-zinc-50 py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-xl w-full bg-white p-10 rounded-3xl shadow-xl border border-zinc-100">
        
        <div class="text-center mb-10">
           @if (settings.siteLogo()) {
             <img [src]="settings.siteLogo()" alt="Logo" class="mx-auto h-20 max-w-[200px] object-contain mb-4">
           }
          <h2 class="text-3xl font-extrabold text-zinc-900">Crear Cuenta</h2>
          <p class="mt-2 text-sm text-zinc-600">
            Únete a {{ settings.siteName() }} y comienza tu formación técnica
          </p>
        </div>

        @if (errorMsg) {
          <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2 text-sm">
            <mat-icon class="text-[20px] w-[20px] h-[20px]">error_outline</mat-icon>
            {{ errorMsg }}
          </div>
        }

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-6">
          
          <div>
            <label for="name" class="block text-sm font-medium text-zinc-700 mb-2">Nombre Completo</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <mat-icon class="text-zinc-400 text-[20px] w-[20px] h-[20px]">person</mat-icon>
              </div>
              <input type="text" id="name" formControlName="name" class="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all" placeholder="Ej. Ana Martínez">
            </div>
          </div>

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
            <label for="password" class="block text-sm font-medium text-zinc-700 mb-2">Contraseña</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <mat-icon class="text-zinc-400 text-[20px] w-[20px] h-[20px]">lock</mat-icon>
              </div>
              <input 
                [type]="showPassword() ? 'text' : 'password'" 
                id="password" 
                formControlName="password" 
                class="w-full pl-10 pr-12 py-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all" 
                placeholder="Mínimo 8 caracteres"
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
            @if (registerForm.get('password')?.touched && registerForm.get('password')?.errors?.['minlength']) {
              <p class="mt-1 text-xs text-red-600">La contraseña debe tener al menos 8 caracteres.</p>
            }
          </div>

          <div>
            <label for="confirmPassword" class="block text-sm font-medium text-zinc-700 mb-2">Confirmar Contraseña</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <mat-icon class="text-zinc-400 text-[20px] w-[20px] h-[20px]">lock_reset</mat-icon>
              </div>
              <input 
                [type]="showConfirmPassword() ? 'text' : 'password'" 
                id="confirmPassword" 
                formControlName="confirmPassword" 
                class="w-full pl-10 pr-12 py-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all" 
                placeholder="Repite tu contraseña"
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
            @if (registerForm.get('confirmPassword')?.touched && registerForm.hasError('passwordMismatch')) {
              <p class="mt-1 text-xs text-red-600">Las contraseñas no coinciden.</p>
            }
          </div>

          <div>
            <label for="courseId" class="block text-sm font-medium text-zinc-700 mb-2">Curso de Interés (Opcional)</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <mat-icon class="text-zinc-400 text-[20px] w-[20px] h-[20px]">school</mat-icon>
              </div>
              <select id="courseId" formControlName="courseId" class="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all appearance-none bg-white">
                <option value="">Selecciona un curso...</option>
                @for (course of courses(); track course.id) {
                  <option [value]="course.id">{{ course.title }}</option>
                }
              </select>
              <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <mat-icon class="text-zinc-400">expand_more</mat-icon>
              </div>
            </div>
          </div>

          <button type="submit" [disabled]="registerForm.invalid" class="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 transition-colors">
            Registrarse
          </button>
        </form>

        <div class="mt-8 text-center text-sm text-zinc-600">
          ¿Ya tienes una cuenta? 
          <a routerLink="/login" class="font-bold text-purple-600 hover:text-purple-500">Inicia sesión aquí</a>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent implements OnInit {
  fb = inject(FormBuilder);
  auth = inject(AuthService);
  courseService = inject(CourseService);
  router = inject(Router);
  route = inject(ActivatedRoute);
  settings = inject(AppSettingsService);
  swal = inject(SweetAlertService);

  courses = this.courseService.courses;
  errorMsg = '';
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  registerForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
    courseId: ['']
  }, {
    validators: (control: any) => {
      const password = control.get('password')?.value;
      const confirmPassword = control.get('confirmPassword')?.value;
      return password === confirmPassword ? null : { passwordMismatch: true };
    }
  });

  ngOnInit() {
    const preselectedCourse = this.route.snapshot.queryParamMap.get('courseId');
    if (preselectedCourse) {
      this.registerForm.patchValue({ courseId: preselectedCourse });
    }
  }

  async onSubmit() {
    if (this.registerForm.valid) {
      const { name, email, password } = this.registerForm.value;
      const res = await this.auth.register(name!, email!, password!);
      
      if (res.success) {
        this.swal.toast('Cuenta creada exitosamente', 'success');
        this.router.navigate(['/profile']);
      } else {
        this.errorMsg = res.message || 'Error al registrar usuario.';
        this.swal.toast(this.errorMsg, 'error');
      }
    }
  }
}
