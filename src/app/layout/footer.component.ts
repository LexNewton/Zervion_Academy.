import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppSettingsService } from '../services/app-settings.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, MatIconModule],
  template: `
    <footer class="bg-black text-zinc-300 pt-16 pb-8 border-t border-zinc-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div class="col-span-1 md:col-span-1">
            <a routerLink="/" class="flex items-center gap-2 text-2xl font-bold text-white mb-4">
              @if (settings.siteLogo()) {
                <img [src]="settings.siteLogo()" alt="Logo" class="h-8 max-w-[150px] object-contain">
              } @else {
                <mat-icon class="text-blue-500">school</mat-icon>
              }
              <span>{{ settings.siteName() }}</span>
            </a>
            <p class="text-sm text-zinc-400 leading-relaxed mb-6 whitespace-pre-wrap">{{ settings.footerDescription() }}</p>
            <div class="flex space-x-4">
              @if (settings.socialFacebook()) {
                <a [href]="settings.socialFacebook()" target="_blank" class="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center hover:bg-purple-600 hover:text-white transition-colors">
                  <mat-icon>facebook</mat-icon>
                </a>
              }
              @if (settings.socialInstagram()) {
                <a [href]="settings.socialInstagram()" target="_blank" class="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center hover:bg-purple-600 hover:text-white transition-colors">
                  <mat-icon>photo_camera</mat-icon> <!-- Instagram conceptual -->
                </a>
              }
              @if (settings.socialYoutube()) {
                <a [href]="settings.socialYoutube()" target="_blank" class="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center hover:bg-purple-600 hover:text-white transition-colors">
                  <mat-icon>play_circle_filled</mat-icon> <!-- YouTube conceptual -->
                </a>
              }
            </div>
          </div>
          
          <div>
            <h3 class="text-white font-semibold mb-4 uppercase tracking-wider text-sm">Enlaces Rápidos</h3>
            <ul class="space-y-3 text-sm">
              <li><a routerLink="/" class="hover:text-blue-400 transition-colors">Inicio</a></li>
              <li><a routerLink="/about" class="hover:text-blue-400 transition-colors">Sobre Nosotros</a></li>
              <li><a routerLink="/courses" class="hover:text-blue-400 transition-colors">Cursos Técnicos</a></li>
              <li><a routerLink="/contact" class="hover:text-blue-400 transition-colors">Contacto</a></li>
            </ul>
          </div>

          <div>
            <h3 class="text-white font-semibold mb-4 uppercase tracking-wider text-sm">Cursos Populares</h3>
            <ul class="space-y-3 text-sm">
              <li><a routerLink="/courses/c3" class="hover:text-blue-400 transition-colors">Cajero Bancario Computarizado</a></li>
              <li><a routerLink="/courses/c4" class="hover:text-blue-400 transition-colors">Auxiliar en Farmacia</a></li>
              <li><a routerLink="/courses/c1" class="hover:text-blue-400 transition-colors">Servicio al Cliente</a></li>
              <li><a routerLink="/courses/c5" class="hover:text-blue-400 transition-colors">Informática Básica</a></li>
            </ul>
          </div>

          <div>
            <h3 class="text-white font-semibold mb-4 uppercase tracking-wider text-sm">Contacto</h3>
            <ul class="space-y-4 text-sm">
              <li class="flex items-start gap-3">
                <mat-icon class="text-blue-500 text-[20px] w-[20px] h-[20px]">location_on</mat-icon>
                <span class="whitespace-pre-wrap">{{ settings.contactAddress() }}</span>
              </li>
              <li class="flex items-center gap-3">
                <mat-icon class="text-blue-500 text-[20px] w-[20px] h-[20px]">phone</mat-icon>
                <span>{{ settings.contactPhone() }}</span>
              </li>
              <li class="flex items-center gap-3">
                <mat-icon class="text-blue-500 text-[20px] w-[20px] h-[20px]">email</mat-icon>
                <span>{{ settings.contactEmail() }}</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div class="border-t border-zinc-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-zinc-500">
          <p>&copy; {{ currentYear }} {{ settings.siteName() }} - Politécnico Virgen de la Altagracia. (Aviso de uso educativo) Todos los derechos reservados.</p>
          <div class="flex space-x-6">
            <a href="#" class="hover:text-white transition-colors">Términos de Uso</a>
            <a href="#" class="hover:text-white transition-colors">Política de Privacidad</a>
          </div>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {
  settings = inject(AppSettingsService);
  currentYear = new Date().getFullYear();
}
