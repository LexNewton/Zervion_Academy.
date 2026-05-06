import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { AppSettingsService } from '../services/app-settings.service';
import { AdminOverlayService } from '../services/admin-overlay.service';
import { MatIconModule } from '@angular/material/icon';
import { SettingsComponent } from './settings.component';
import { AdminCoursesComponent } from './admin-courses.component';
import { AdminLessonsComponent } from './admin-lessons.component';
import { AdminStudentsComponent } from './admin-students.component';
import { AdminOverviewComponent } from './admin-overview.component';
import { AdminEnrollmentsComponent } from './admin-enrollments.component';
import { AdminAdminsComponent } from './admin-admins.component';
import { AdminCertificatesComponent } from './admin-certificates.component';
import { AdminLogsComponent } from './admin-logs.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [MatIconModule, SettingsComponent, AdminCoursesComponent, AdminLessonsComponent, AdminStudentsComponent, AdminOverviewComponent, AdminEnrollmentsComponent, AdminAdminsComponent, AdminCertificatesComponent, AdminLogsComponent],
  template: `
    @if (adminOverlay.isOpen()) {
      <div class="fixed inset-0 z-[200] flex bg-zinc-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <!-- Sidebar -->
        <!-- Mobile Backdrop -->
        @if (mobileMenuOpen()) {
          <div class="fixed inset-0 bg-zinc-900/50 z-20 md:hidden" (click)="mobileMenuOpen.set(false)"></div>
        }
        <aside class="fixed md:static inset-y-0 left-0 w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col shrink-0 transition-transform duration-300 z-30 md:translate-x-0"
               [class.-translate-x-full]="!mobileMenuOpen()"
               [class.translate-x-0]="mobileMenuOpen()">
          <div class="p-6 border-b border-zinc-800/80 flex justify-between items-center bg-zinc-950">
            <div>
              <h2 class="text-xl font-bold text-white tracking-wide">Admin<span class="text-purple-500">Panel</span></h2>
              <p class="text-zinc-500 mb-0 leading-none mt-1 text-xs uppercase">{{ settings.siteName() }}</p>
            </div>
            <button class="text-zinc-400 md:hidden p-1 rounded hover:bg-zinc-800" (click)="mobileMenuOpen.set(false)"><mat-icon>close</mat-icon></button>
          </div>
          
          <nav class="flex-1 overflow-y-auto py-6 px-4 space-y-2">
            <button (click)="selectTab('overview')" [class.bg-zinc-800]="activeTab() === 'overview'" [class.text-white]="activeTab() === 'overview'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:bg-zinc-800/50 hover:text-white transition-colors text-sm font-medium">
              <mat-icon>dashboard</mat-icon> Resumen del Sistema
            </button>
            <button (click)="selectTab('enrollments')" [class.bg-zinc-800]="activeTab() === 'enrollments'" [class.text-white]="activeTab() === 'enrollments'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:bg-zinc-800/50 hover:text-white transition-colors text-sm font-medium">
              <mat-icon>how_to_reg</mat-icon> Inscripciones
            </button>
            <button (click)="selectTab('users')" [class.bg-zinc-800]="activeTab() === 'users'" [class.text-white]="activeTab() === 'users'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:bg-zinc-800/50 hover:text-white transition-colors text-sm font-medium">
              <mat-icon>people</mat-icon> Gestión de Usuarios
            </button>
            <button (click)="selectTab('admins')" [class.bg-zinc-800]="activeTab() === 'admins'" [class.text-white]="activeTab() === 'admins'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:bg-zinc-800/50 hover:text-white transition-colors text-sm font-medium">
              <mat-icon>admin_panel_settings</mat-icon> Administradores
            </button>
            <button (click)="selectTab('courses')" [class.bg-zinc-800]="activeTab() === 'courses'" [class.text-white]="activeTab() === 'courses'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:bg-zinc-800/50 hover:text-white transition-colors text-sm font-medium">
              <mat-icon>auto_stories</mat-icon> Cursos
            </button>
            <button (click)="selectTab('lessons')" [class.bg-zinc-800]="activeTab() === 'lessons'" [class.text-white]="activeTab() === 'lessons'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:bg-zinc-800/50 hover:text-white transition-colors text-sm font-medium">
              <mat-icon>play_lesson</mat-icon> Lecciones
            </button>
            <button (click)="selectTab('certificates')" [class.bg-zinc-800]="activeTab() === 'certificates'" [class.text-white]="activeTab() === 'certificates'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:bg-zinc-800/50 hover:text-white transition-colors text-sm font-medium">
              <mat-icon>workspace_premium</mat-icon> Certificados
            </button>
            <button (click)="selectTab('settings')" [class.bg-zinc-800]="activeTab() === 'settings'" [class.text-white]="activeTab() === 'settings'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:bg-zinc-800/50 hover:text-white transition-colors text-sm font-medium">
              <mat-icon>settings</mat-icon> Configuración
            </button>
            <button (click)="selectTab('logs')" [class.bg-zinc-800]="activeTab() === 'logs'" [class.text-white]="activeTab() === 'logs'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:bg-zinc-800/50 hover:text-white transition-colors text-sm font-medium">
              <mat-icon>security</mat-icon> Auditoría
            </button>
          </nav>
          
          <div class="p-4 border-t border-zinc-800/80">
            <button (click)="closeAdmin()" class="w-full flex items-center justify-center gap-2 px-4 py-3 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white rounded-xl transition-all text-sm font-bold mb-2">
              <mat-icon>public</mat-icon> Volver al Sitio
            </button>
            <button (click)="logout()" class="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-900/40 text-red-400 hover:bg-red-600 hover:text-white rounded-xl transition-all text-sm font-bold">
              <mat-icon>logout</mat-icon> Cerrar Sesión
            </button>
          </div>
        </aside>

        <!-- Main Content -->
        <main class="flex-1 h-screen flex flex-col overflow-hidden bg-zinc-50">
          
          <!-- Top Bar for Desktop -->
          <div class="hidden md:flex items-center justify-end px-8 py-4 border-b border-zinc-200 bg-white sticky top-0 z-10 shrink-0 shadow-sm">
             <button (click)="closeAdmin()" class="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 px-4 py-2 rounded-xl transition-all font-bold text-sm">
               <mat-icon class="text-[20px] w-[20px] h-[20px]">close</mat-icon> Cerrar Panel
             </button>
          </div>

          <!-- Mobile Header -->
          <div class="md:hidden flex items-center justify-between p-4 bg-white border-b border-zinc-200 sticky top-0 z-10 shrink-0">
            <button class="text-zinc-500 flex items-center p-2 rounded-lg hover:bg-zinc-50" (click)="mobileMenuOpen.set(true)">
              <mat-icon>menu</mat-icon>
            </button>
            <h2 class="font-bold text-zinc-900">Admin</h2>
            <button (click)="closeAdmin()" class="text-zinc-500 hover:text-zinc-900 flex items-center p-2 rounded-lg hover:bg-zinc-50"><mat-icon>close</mat-icon></button>
          </div>

          <div class="flex-1 overflow-y-auto p-4 sm:p-8">
            @if (activeTab() === 'overview') {
              <app-admin-overview></app-admin-overview>
            }

            @if (activeTab() === 'enrollments') {
              <app-admin-enrollments></app-admin-enrollments>
            }

            @if (activeTab() === 'users') {
              <app-admin-students></app-admin-students>
            }

            @if (activeTab() === 'admins') {
              <app-admin-admins></app-admin-admins>
            }

            @if (activeTab() === 'settings') {
              <app-settings></app-settings>
            }

            @if (activeTab() === 'courses') {
              <app-admin-courses></app-admin-courses>
            }

            @if (activeTab() === 'lessons') {
              <app-admin-lessons></app-admin-lessons>
            }

            @if (activeTab() === 'certificates') {
              <app-admin-certificates></app-admin-certificates>
            }

            @if (activeTab() === 'logs') {
              <app-admin-logs></app-admin-logs>
            }
          </div>
        </main> <!-- End Main Content -->
      </div>
    }
  `
})
export class AdminComponent {
  auth = inject(AuthService);
  settings = inject(AppSettingsService);
  adminOverlay = inject(AdminOverlayService);
  
  activeTab = this.adminOverlay.activeTab;
  mobileMenuOpen = signal(false);
  
  users = this.auth.allUsers;

  selectTab(tab: 'overview'|'users'|'enrollments'|'admins'|'courses'|'lessons'|'settings'|'certificates'|'logs') {
    this.activeTab.set(tab);
    if (tab !== 'logs') {
      this.adminOverlay.logSearchTerm.set('');
    }
    this.mobileMenuOpen.set(false);
  }

  logout() {
    this.auth.logout();
    this.adminOverlay.close();
  }

  closeAdmin() {
    this.adminOverlay.close();
  }
}
