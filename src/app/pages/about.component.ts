import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AppSettingsService } from '../services/app-settings.service';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="bg-white min-h-screen">
      <!-- Hero -->
      <div class="bg-black text-white py-20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 class="text-4xl md:text-5xl font-extrabold mb-6">Sobre Nosotros</h1>
          <p class="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Conoce más sobre {{ settings.siteName() }}, la plataforma educativa y nuestra misión de formar profesionales de excelencia.
          </p>
        </div>
      </div>

      <!-- Content -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 class="text-3xl font-bold text-zinc-900 mb-6">Nuestra Historia</h2>
            <p class="text-zinc-600 leading-relaxed mb-6 text-lg whitespace-pre-wrap">{{ settings.aboutUsText() }}</p>
            <div class="mt-8">
              <h3 class="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-4">Síguenos en nuestras redes</h3>
              <div class="flex space-x-4">
                @if (settings.socialFacebook()) {
                  <a [href]="settings.socialFacebook()" target="_blank" class="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors shadow-sm cursor-pointer">
                    <mat-icon>facebook</mat-icon>
                  </a>
                }
                @if (settings.socialInstagram()) {
                  <a [href]="settings.socialInstagram()" target="_blank" class="w-12 h-12 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center hover:bg-pink-600 hover:text-white transition-colors shadow-sm cursor-pointer">
                    <mat-icon>photo_camera</mat-icon>
                  </a>
                }
                @if (settings.socialYoutube()) {
                  <a [href]="settings.socialYoutube()" target="_blank" class="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors shadow-sm cursor-pointer">
                    <mat-icon>play_circle_filled</mat-icon>
                  </a>
                }
              </div>
            </div>
          </div>
          <div class="relative">
            <div class="absolute inset-0 bg-blue-500 rounded-2xl transform translate-x-4 translate-y-4 opacity-20"></div>
            <img [src]="settings.aboutUsImageUrl()" alt="Sobre nosotros" class="relative rounded-2xl shadow-xl w-full object-cover" referrerpolicy="no-referrer">
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24">
          <div class="bg-zinc-50 p-8 rounded-2xl border border-zinc-100 text-center">
            <div class="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <mat-icon class="text-3xl w-8 h-8">visibility</mat-icon>
            </div>
            <h3 class="text-xl font-bold text-zinc-900 mb-4">Visión</h3>
            <p class="text-zinc-600">Ser la institución líder en educación técnica virtual, reconocida por la excelencia de sus egresados y su contribución al desarrollo social.</p>
          </div>
          <div class="bg-zinc-50 p-8 rounded-2xl border border-zinc-100 text-center">
            <div class="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <mat-icon class="text-3xl w-8 h-8">flag</mat-icon>
            </div>
            <h3 class="text-xl font-bold text-zinc-900 mb-4">Misión</h3>
            <p class="text-zinc-600">Formar profesionales técnicos competentes, éticos y emprendedores, mediante programas educativos innovadores y accesibles.</p>
          </div>
          <div class="bg-zinc-50 p-8 rounded-2xl border border-zinc-100 text-center">
            <div class="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <mat-icon class="text-3xl w-8 h-8">favorite</mat-icon>
            </div>
            <h3 class="text-xl font-bold text-zinc-900 mb-4">Valores</h3>
            <p class="text-zinc-600">Excelencia, Compromiso, Innovación, Ética profesional y Responsabilidad social en cada paso que damos.</p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AboutComponent {
  settings = inject(AppSettingsService);
}
