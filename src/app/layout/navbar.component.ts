import { Component, inject, signal, ElementRef, HostListener, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CourseService } from '../services/course.service';
import { AppSettingsService } from '../services/app-settings.service';
import { AdminOverlayService } from '../services/admin-overlay.service';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { Course } from '../models/types';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule, FormsModule],
  template: `
    <nav class="bg-white border-b border-zinc-200 sticky top-0 z-50 transition-all duration-300">
      <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-20">
          <!-- Left: Hamburger & Logo -->
          <div class="flex items-center gap-4 md:gap-6">
            <button (click)="mobileMenuOpen = !mobileMenuOpen" class="text-zinc-900 hover:bg-zinc-100 focus:outline-none p-2 rounded-lg transition-colors flex items-center justify-center -ml-2">
              <mat-icon>menu</mat-icon>
            </button>
            <a routerLink="/" class="flex items-center gap-3 text-xl md:text-2xl font-bold tracking-tight shrink-0 text-zinc-900" style="margin-left: -0.5rem">
               @if (settings.siteLogo()) {
                <img [src]="settings.siteLogo()" alt="Logo" class="h-10 max-w-[140px] object-contain">
               } @else {
                  <div class="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                    <mat-icon class="text-white">school</mat-icon>
                  </div>
               }
              <span class="hidden lg:block font-extrabold">{{ settings.siteName() }}</span>
            </a>
          </div>

          <!-- Middle: Desktop Menu & Search -->
          <div class="hidden md:flex flex-1 items-center justify-between px-6">
            <!-- Desktop Menu -->
            <div class="flex items-center gap-6 xl:gap-8">
              <a routerLink="/" routerLinkActive="text-blue-600 font-semibold" [routerLinkActiveOptions]="{exact: true}" class="text-zinc-600 hover:text-blue-600 transition-colors font-medium text-[15px]">Inicio</a>
            </div>

            <!-- Global Search Bar (Small) Removed -->
          </div>
          
          <!-- Right: Desktop User Menu or Login -->
          <div class="hidden md:flex items-center gap-4 shrink-0">
            @if (auth.currentUser()) {
              <div #userMenuContainer class="relative pl-6 border-l border-zinc-200">
                <button (click)="dropdownOpen.set(!dropdownOpen())" class="flex items-center gap-3 hover:opacity-80 transition-opacity focus:outline-none group">
                  <img [src]="auth.currentUser()?.avatarUrl || 'https://api.dicebear.com/9.x/fun-emoji/svg?seed=' + auth.currentUser()?.email" alt="Avatar" class="w-10 h-10 rounded-full border-2 border-white shadow-md bg-zinc-100 object-cover" (error)="handleImageError($event)">
                  <div class="flex flex-col items-start translate-y-0.5">
                    <span class="font-bold text-zinc-900 text-sm truncate max-w-[120px] leading-tight">{{ auth.currentUser()?.name?.split(' ')?.[0] }}</span>
                    <span class="text-xs text-zinc-500 font-medium">Mi cuenta</span>
                  </div>
                  <mat-icon class="text-zinc-400 group-hover:text-zinc-700 transition-all duration-300" [class.rotate-180]="dropdownOpen()">keyboard_arrow_down</mat-icon>
                </button>

                <!-- Dropdown Menu -->
                @if (dropdownOpen()) {
                  <div class="absolute right-0 mt-4 w-64 bg-white rounded-2xl shadow-2xl py-3 border border-zinc-100 z-50 animate-in fade-in slide-in-from-top-4 duration-200">
                    <div class="px-5 pb-3 mb-2 border-b border-zinc-100">
                      <p class="font-bold text-zinc-900 truncate">{{ auth.currentUser()?.name }}</p>
                      <p class="text-sm text-zinc-500 truncate">{{ auth.currentUser()?.email }}</p>
                    </div>
                    <a routerLink="/profile" (click)="dropdownOpen.set(false)" class="flex items-center gap-3 px-5 py-2.5 text-zinc-700 hover:bg-zinc-50 hover:text-blue-600 transition-colors">
                      <mat-icon class="text-[20px]">person</mat-icon>
                      <span class="font-medium text-[15px]">Mi Perfil y Cursos</span>
                    </a>
                    <button (click)="showUserInfo.set(true); dropdownOpen.set(false)" class="w-full flex items-center gap-3 px-5 py-2.5 text-zinc-700 hover:bg-zinc-50 hover:text-blue-600 transition-colors text-left">
                      <mat-icon class="text-[20px]">info</mat-icon>
                      <span class="font-medium text-[15px]">Información Personal</span>
                    </button>
                    <!-- Solo directivos para opciones maestras -->
                    @if (auth.currentUser()?.role === 'admin') {
                      <div class="my-2 border-t border-zinc-100"></div>
                      <button (click)="openAdminPanel(); dropdownOpen.set(false)" class="w-full flex items-center gap-3 px-5 py-2.5 text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors text-left">
                        <mat-icon class="text-[20px]">admin_panel_settings</mat-icon>
                        <span class="font-bold text-[15px]">Panel de Control</span>
                      </button>
                      <button (click)="goToSettings(); dropdownOpen.set(false)" class="w-full flex items-center gap-3 px-5 py-2.5 text-zinc-700 hover:bg-zinc-50 hover:text-blue-600 transition-colors text-left">
                        <mat-icon class="text-[20px]">settings</mat-icon>
                        <span class="font-medium text-[15px]">Configuración Global</span>
                      </button>
                    }
                    <div class="h-px bg-zinc-100 my-2"></div>
                    <button (click)="confirmLogout(); dropdownOpen.set(false)" class="w-full flex items-center gap-3 px-5 py-2.5 text-red-600 hover:bg-red-50 transition-colors text-left">
                      <mat-icon class="text-[20px]">logout</mat-icon>
                      <span class="font-medium text-[15px]">Cerrar sesión</span>
                    </button>
                  </div>
                }
              </div>
            } @else {
              <div class="flex items-center gap-4 pl-6 border-l border-zinc-200">
                <a routerLink="/login" class="text-zinc-600 hover:text-zinc-900 font-bold transition-colors text-[15px] whitespace-nowrap">
                  Iniciar sesión
                </a>
                <a routerLink="/register" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-full font-bold transition-all shadow-md hover:shadow-lg shadow-blue-600/20 text-[15px] whitespace-nowrap active:scale-95">
                  Regístrate gratis
                </a>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Left Sidebar Overlay Menu -->
      @if (mobileMenuOpen) {
        <div class="fixed inset-0 z-[100] flex">
          <!-- Backdrop -->
          <div class="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" (click)="mobileMenuOpen = false"></div>
          
          <!-- Sidebar -->
          <div class="relative w-[300px] h-full bg-white shadow-2xl animate-in slide-in-from-left duration-300 flex flex-col z-[101]">
            <div class="p-6 border-b border-zinc-100 flex items-center justify-between">
              <a routerLink="/" (click)="mobileMenuOpen = false" class="flex items-center gap-3 text-xl font-bold tracking-tight text-zinc-900">
                 @if (settings.siteLogo()) {
                  <img [src]="settings.siteLogo()" alt="Logo" class="h-8 max-w-[120px] object-contain">
                 } @else {
                    <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
                      <mat-icon class="text-white text-[18px] w-[18px] h-[18px]">school</mat-icon>
                    </div>
                 }
                <span>{{ settings.siteName() }}</span>
              </a>
              <button (click)="mobileMenuOpen = false" class="text-zinc-500 hover:text-zinc-900 rounded-full hover:bg-zinc-100 w-10 h-10 flex items-center justify-center transition-colors">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <!-- Mobile Search Removed -->
            
            <!-- Navigation Links -->
            <div class="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-1">
              <a routerLink="/" (click)="mobileMenuOpen = false" class="flex items-center gap-3 px-4 py-3 font-semibold text-zinc-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors">
                <mat-icon>home</mat-icon> Inicio
              </a>

              <!-- User specific links -->
               @if (auth.currentUser()) {
                 <div class="h-px bg-zinc-100 my-2 mx-4"></div>
                 <h4 class="px-4 py-2 text-xs font-bold text-zinc-400 uppercase tracking-wider">Mi Cuenta</h4>
                 
                 <a routerLink="/profile" (click)="mobileMenuOpen = false" class="flex items-center gap-3 px-4 py-3 font-semibold text-zinc-700 hover:bg-zinc-100 rounded-xl transition-colors">
                    <mat-icon>person</mat-icon> Perfil y Cursos
                 </a>
                 <button (click)="showUserInfo.set(true); mobileMenuOpen = false" class="w-full flex items-center gap-3 px-4 py-3 font-semibold text-zinc-700 hover:bg-zinc-100 rounded-xl transition-colors text-left">
                   <mat-icon>info</mat-icon> Información personal
                 </button>
                 <a routerLink="/certificate" (click)="mobileMenuOpen = false" class="flex items-center gap-3 px-4 py-3 font-semibold text-zinc-700 hover:bg-zinc-100 rounded-xl transition-colors">
                    <mat-icon>workspace_premium</mat-icon> Certificados
                 </a>
                 
                 @if (auth.currentUser()?.role === 'admin') {
                   <div class="h-px bg-zinc-100 my-2 mx-4"></div>
                 <h4 class="px-4 py-2 text-xs font-bold text-purple-400 uppercase tracking-wider">Administración</h4>

                   <button (click)="openAdminPanel(); mobileMenuOpen = false" class="w-full flex items-center gap-3 px-4 py-3 font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors mt-2 text-left">
                     <mat-icon>admin_panel_settings</mat-icon> Panel Admin
                   </button>
                   <button (click)="goToSettings(); mobileMenuOpen = false" class="w-full flex items-center gap-3 px-4 py-3 font-semibold text-zinc-700 hover:bg-zinc-100 rounded-xl transition-colors text-left mt-1">
                     <mat-icon>settings</mat-icon> Configuración
                   </button>
                 }
               }
            </div>

            <!-- Footer of Sidebar -->
            <div class="p-4 border-t border-zinc-100">
              @if (auth.currentUser()) {
                <div class="flex items-center gap-3 mb-4 px-2">
                  <img [src]="auth.currentUser()?.avatarUrl || 'https://api.dicebear.com/9.x/fun-emoji/svg?seed=' + auth.currentUser()?.email" alt="Avatar" class="w-10 h-10 rounded-full border border-zinc-200 object-cover" (error)="handleImageError($event)">
                  <div class="flex flex-col">
                    <span class="font-bold text-sm text-zinc-900 truncate max-w-[150px]">{{ auth.currentUser()?.name }}</span>
                    <span class="text-xs text-zinc-500 truncate max-w-[150px]">{{ auth.currentUser()?.email }}</span>
                  </div>
                </div>
                <button (click)="confirmLogout(); mobileMenuOpen = false" class="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors font-bold text-sm">
                  <mat-icon class="text-[18px] w-[18px] h-[18px]">logout</mat-icon> Cerrar Sesión
                </button>
              } @else {
                <div class="flex flex-col gap-2">
                  <a routerLink="/login" (click)="mobileMenuOpen = false" class="w-full py-2.5 text-center text-sm font-bold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-xl transition-colors">Iniciar sesión</a>
                  <a routerLink="/register" (click)="mobileMenuOpen = false" class="w-full py-2.5 text-center text-sm font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm">Regístrate gratis</a>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </nav>

    <!-- Logout Confirmation Modal -->
    @if (showLogoutConfirm()) {
      <div class="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div class="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
          <div class="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <mat-icon class="text-3xl w-8 h-8">logout</mat-icon>
          </div>
          <h3 class="text-2xl font-bold text-center text-zinc-900 mb-2">¿Cerrar sesión?</h3>
          <p class="text-center text-zinc-500 mb-8">¿Estás seguro de que deseas salir de tu cuenta? Tendrás que volver a ingresar tus credenciales.</p>
          <div class="flex gap-4">
            <button (click)="showLogoutConfirm.set(false)" class="flex-1 px-4 py-3 rounded-xl font-bold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 transition-colors">
              Cancelar
            </button>
            <button (click)="executeLogout()" class="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-lg shadow-red-600/20">
              Confirmar
            </button>
          </div>
        </div>
      </div>
    }

    <!-- User Info Modal -->
    @if (showUserInfo()) {
      <div class="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div class="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200 relative">
          <button (click)="showUserInfo.set(false)" class="absolute top-4 right-4 text-zinc-400 hover:text-zinc-700 transition-colors">
            <mat-icon>close</mat-icon>
          </button>
          
          <div class="flex flex-col items-center mb-6">
            <img [src]="auth.currentUser()?.avatarUrl || 'https://api.dicebear.com/9.x/fun-emoji/svg?seed=' + auth.currentUser()?.email" alt="Avatar" class="w-24 h-24 rounded-full border-4 border-purple-100 bg-white object-cover mb-4">
            <h3 class="text-2xl font-bold text-zinc-900">{{ auth.currentUser()?.name }}</h3>
            <p class="text-zinc-500">{{ auth.currentUser()?.email }}</p>
            <span class="mt-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold uppercase tracking-wider">
              {{ auth.currentUser()?.role === 'admin' ? 'Administrador' : 'Estudiante' }}
            </span>
          </div>

          <div class="bg-zinc-50 rounded-2xl p-5 border border-zinc-100">
            <h4 class="font-bold text-zinc-900 mb-3 flex items-center gap-2">
              <mat-icon class="text-purple-500 text-[20px] w-[20px] h-[20px]">menu_book</mat-icon>
              Cursos Inscritos ({{ auth.currentUser()?.enrolledCourses?.length || 0 }})
            </h4>
            
            @if (auth.currentUser()?.enrolledCourses?.length) {
              <ul class="space-y-3">
                @for (enrollment of auth.currentUser()?.enrolledCourses; track enrollment.courseId) {
                  <li class="flex justify-between items-center text-sm">
                    <span class="text-zinc-700 font-medium">{{ getCourseName(enrollment.courseId) }}</span>
                    <span class="text-purple-600 font-bold">{{ enrollment.progress }}%</span>
                  </li>
                }
              </ul>
            } @else {
              <p class="text-sm text-zinc-500 italic">No estás inscrito en ningún curso aún.</p>
            }
          </div>
        </div>
      </div>
    }
  `
})
export class NavbarComponent {
  auth = inject(AuthService);
  courseService = inject(CourseService);
  router = inject(Router);
  settings = inject(AppSettingsService);
  adminOverlay = inject(AdminOverlayService);
  
  mobileMenuOpen = false;
  dropdownOpen = signal(false);
  showLogoutConfirm = signal(false);
  showUserInfo = signal(false);
  
  userMenuContainer = viewChild<ElementRef>('userMenuContainer');

  searchQuery = '';
  searchResults = signal<Course[]>([]);
  showSearchResults = signal(false);

  @HostListener('document:click', ['$event'])
  clickout(event: MouseEvent) {
    const container = this.userMenuContainer()?.nativeElement;
    if (this.dropdownOpen() && container && !container.contains(event.target as Node)) {
      this.dropdownOpen.set(false);
    }
    
    // Check if clicked outside search to close dropdown
    const target = event.target as HTMLElement;
    if (!target.closest('input[type="text"]') && !target.closest('.absolute')) {
      this.showSearchResults.set(false);
    }
  }

  onSearchInput(value: string | Event) {
    let text = typeof value === 'string' ? value : (value.target as HTMLInputElement).value;
    this.searchQuery = text;
    if (!this.searchQuery.trim()) {
      this.searchResults.set([]);
      this.showSearchResults.set(false);
      return;
    }
    this.showSearchResults.set(true);
    // Real-time filtering
    const allCourses = this.courseService.courses();
    const query = this.searchQuery.toLowerCase();
    const results = allCourses.filter(c => 
      c.title.toLowerCase().includes(query) || 
      c.shortDescription.toLowerCase().includes(query) ||
      c.level.toLowerCase().includes(query)
    ).slice(0, 5); // Limit to 5 results
    this.searchResults.set(results);
  }

  closeSearch() {
    this.showSearchResults.set(false);
    this.searchQuery = '';
  }

  confirmLogout() {
    this.showLogoutConfirm.set(true);
  }

  executeLogout() {
    this.auth.logout();
    this.showLogoutConfirm.set(false);
    this.adminOverlay.close();
    this.router.navigate(['/']);
  }

  openAdminPanel() {
    this.adminOverlay.open();
  }

  goToSettings() {
    this.router.navigate(['/settings']);
  }

  getCourseName(courseId: string): string {
    const course = this.courseService.getCourseById(courseId);
    return course ? course.title : 'Curso Desconocido';
  }

  onSearch() {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/courses'], { queryParams: { q: this.searchQuery.trim() } });
      this.searchQuery = ''; // Clear after search
    }
  }

  handleImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.src = 'https://api.dicebear.com/9.x/fun-emoji/svg?seed=user';
  }
}

