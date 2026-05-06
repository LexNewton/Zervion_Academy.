import { Component, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AppSettingsService } from '../services/app-settings.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [MatIconModule, ReactiveFormsModule],
  template: `
    <div class="bg-zinc-50 min-h-screen py-20 relative overflow-hidden">
      <!-- Decorative background -->
      <div class="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[800px] h-[800px] bg-gradient-to-br from-blue-50 to-purple-50 rounded-full blur-3xl opacity-50 z-0 pointer-events-none"></div>
      
      <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div class="text-center max-w-3xl mx-auto mb-16 animate-in slide-in-from-bottom-4 duration-700">
          <h1 class="text-5xl font-extrabold text-zinc-900 mb-6 tracking-tight">Estamos aquí para ayudarte</h1>
          <p class="text-xl text-zinc-600 leading-relaxed">
            ¿Tienes alguna duda sobre nuestros cursos? Escríbenos o encuéntranos en nuestras redes sociales.
          </p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-5 gap-12">
          
          <!-- Contact Form -->
          <div class="lg:col-span-3 bg-white rounded-3xl shadow-xl shadow-zinc-200/50 p-8 md:p-12 border border-zinc-100 animate-in slide-in-from-bottom-8 duration-700 delay-100">
            <h2 class="text-2xl font-bold text-zinc-900 mb-8 flex items-center gap-3">
              <mat-icon class="text-blue-600">mail</mat-icon> Envíanos un mensaje
            </h2>

            @if (showSuccess()) {
              <div class="bg-green-50 border border-green-200 rounded-2xl p-6 mb-8 flex items-start gap-4 animate-in zoom-in-95 mt-4">
                <div class="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center shrink-0">
                  <mat-icon>check_circle</mat-icon>
                </div>
                <div>
                  <h3 class="text-lg font-bold text-green-800 mb-1">¡Mensaje enviado con éxito!</h3>
                  <p class="text-green-700">Gracias por contactarnos. Te responderemos a tu correo lo antes posible.</p>
                </div>
              </div>
            } @else {
              <form [formGroup]="contactForm" (ngSubmit)="onSubmit()" class="space-y-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label class="block text-sm font-bold text-zinc-700 mb-2">Nombre completo</label>
                    <input type="text" formControlName="name" class="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors" [class.border-red-300]="isInvalid('name')" placeholder="Ej. Juan Pérez">
                    @if (isInvalid('name')) {
                      <p class="text-red-500 text-xs mt-1 font-medium">El nombre es requerido</p>
                    }
                  </div>
                  <div>
                    <label class="block text-sm font-bold text-zinc-700 mb-2">Correo electrónico</label>
                    <input type="email" formControlName="email" class="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors" [class.border-red-300]="isInvalid('email')" placeholder="Ej. juan@correo.com">
                    @if (isInvalid('email')) {
                      <p class="text-red-500 text-xs mt-1 font-medium">Ingresa un correo válido</p>
                    }
                  </div>
                </div>

                <div>
                  <label class="block text-sm font-bold text-zinc-700 mb-2">Asunto</label>
                  <input type="text" formControlName="subject" class="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors" [class.border-red-300]="isInvalid('subject')" placeholder="¿En qué podemos ayudarte?">
                  @if (isInvalid('subject')) {
                    <p class="text-red-500 text-xs mt-1 font-medium">El asunto es requerido</p>
                  }
                </div>

                <div>
                  <label class="block text-sm font-bold text-zinc-700 mb-2">Mensaje</label>
                  <textarea formControlName="message" rows="5" class="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors resize-none" [class.border-red-300]="isInvalid('message')" placeholder="Escribe tu mensaje detallado aquí..."></textarea>
                  @if (isInvalid('message')) {
                    <p class="text-red-500 text-xs mt-1 font-medium">El mensaje es requerido</p>
                  }
                </div>

                @if (showError()) {
                  <div class="bg-red-50 text-red-600 text-sm font-medium px-4 py-3 rounded-lg border border-red-100 flex items-center gap-2">
                    <mat-icon class="text-[18px] w-[18px] h-[18px]">error</mat-icon>
                    Ocurrió un error al enviar el mensaje. Por favor intenta nuevamente.
                  </div>
                }

                <button type="submit" [disabled]="isSubmitting()" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all shadow-md hover:shadow-xl shadow-blue-600/20 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4">
                  @if (isSubmitting()) {
                    <mat-icon class="animate-spin">sync</mat-icon> Enviando...
                  } @else {
                    <mat-icon>send</mat-icon> Enviar mensaje
                  }
                </button>
              </form>
            }
          </div>

          <!-- Social Links Sidebar -->
          <div class="lg:col-span-2 space-y-6 animate-in slide-in-from-bottom-8 duration-700 delay-200 mt-4 md:mt-0">
            <div class="bg-zinc-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden group">
              <div class="absolute top-0 right-0 w-32 h-32 bg-red-500 rounded-full blur-[80px] opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <h3 class="text-2xl font-bold mb-6 relative z-10">Síguenos en YouTube</h3>
              <p class="text-zinc-400 mb-8 relative z-10 leading-relaxed">Descubre nuestro contenido gratuito, tutoriales y novedades sobre nuevos cursos.</p>
              <a href="https://www.youtube.com/channel/UCUjqx9RhzPSnKELRsO5w8IA" target="_blank" class="inline-flex items-center gap-3 bg-red-600 hover:bg-red-700 text-white px-6 py-3.5 rounded-xl font-bold transition-all shadow-lg hover:shadow-red-600/30 w-full justify-center relative z-10 group-hover:-translate-y-1">
                <mat-icon>play_circle_filled</mat-icon> Suscribirse al canal
              </a>
            </div>

            <div class="bg-white rounded-3xl p-8 border border-zinc-200 shadow-xl shadow-zinc-200/40 relative overflow-hidden group">
              <div class="absolute top-0 right-0 w-32 h-32 bg-pink-500 rounded-full blur-[80px] opacity-10 group-hover:opacity-20 transition-opacity"></div>
              <h3 class="text-2xl font-bold text-zinc-900 mb-6 relative z-10">Comunidad en Instagram</h3>
              <p class="text-zinc-500 mb-8 relative z-10 leading-relaxed">Únete a nuestra comunidad, interactúa y mira el detrás de escena de nuestros proyectos.</p>
              <a href="https://www.instagram.com/lon1210gamer/" target="_blank" class="inline-flex items-center gap-3 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:from-pink-600 hover:via-purple-600 hover:to-indigo-600 text-white px-6 py-3.5 rounded-xl font-bold transition-all shadow-lg hover:shadow-purple-500/30 w-full justify-center relative z-10 group-hover:-translate-y-1">
                <mat-icon>photo_camera</mat-icon> Seguir en Instagram
              </a>
            </div>
            
            <div class="bg-blue-50 rounded-3xl p-8 border border-blue-100 flex items-center gap-5">
              <div class="w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
                <mat-icon class="text-3xl">mark_email_unread</mat-icon>
              </div>
              <div>
                <h4 class="font-bold text-blue-900 text-lg">Respuesta rápida</h4>
                <p class="text-blue-700 mt-1">Normalmente respondemos en menos de 24 horas hábiles.</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  `
})
export class ContactComponent {
  private fb = inject(FormBuilder);
  
  showSuccess = signal(false);
  showError = signal(false);
  isSubmitting = signal(false);

  contactForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', [Validators.required, Validators.minLength(5)]],
    message: ['', [Validators.required, Validators.minLength(10)]]
  });

  isInvalid(field: string): boolean {
    const control = this.contactForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  onSubmit() {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.showError.set(false);

    // Simulate API call to send email
    setTimeout(() => {
      this.isSubmitting.set(false);
      this.showSuccess.set(true);
      this.contactForm.reset();
      
      // Auto hide success message after 5 seconds
      setTimeout(() => {
        this.showSuccess.set(false);
      }, 5000);
    }, 1500);
  }
}

