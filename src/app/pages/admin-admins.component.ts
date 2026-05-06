import { Component, inject, computed, signal, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { AdminOverlayService } from '../services/admin-overlay.service';
import { User } from '../models/types';
import { MatIconModule } from '@angular/material/icon';
import { DatePipe, UpperCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SweetAlertService } from '../services/sweet-alert.service';

@Component({
  selector: 'app-admin-admins',
  standalone: true,
  imports: [MatIconModule, DatePipe, UpperCasePipe, FormsModule],
  template: `
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-zinc-900">Administradores</h1>
      <p class="text-zinc-500 mt-1">Gestión de roles y permisos del personal administrativo</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="bg-indigo-600 rounded-3xl p-6 text-white shadow-lg shadow-indigo-200">
        <h3 class="text-indigo-100 font-bold mb-2">Total Administradores</h3>
        <p class="text-4xl font-extrabold">{{ admins().length }}</p>
      </div>
      <div class="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm flex items-center justify-between cursor-pointer hover:border-indigo-300 transition-colors" (click)="openCreateModal()">
        <div>
           <h3 class="text-zinc-500 font-bold mb-1">Nuevo Administrador</h3>
           <p class="text-sm font-medium text-indigo-600">Crear cuenta +</p>
        </div>
        <div class="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
           <mat-icon>person_add</mat-icon>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-3xl shadow-sm border border-zinc-100 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr class="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wider border-b border-zinc-100">
              <th class="p-4 font-semibold">Usuario</th>
              <th class="p-4 font-semibold">Rol</th>
              <th class="p-4 font-semibold">Agregado</th>
              <th class="p-4 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-zinc-100 text-sm">
            @for (admin of admins(); track admin.id) {
              <tr class="hover:bg-zinc-50 transition-colors group">
                <td class="p-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0" 
                         [class]="admin.role === 'superadmin' ? 'bg-amber-100 text-amber-700' : 'bg-purple-100 text-purple-700'">
                      {{ admin.name.charAt(0) | uppercase }}
                    </div>
                    <div>
                      <span class="font-bold text-zinc-900 block">{{ admin.name }}</span>
                      <span class="text-zinc-500 text-xs">{{ admin.email }}</span>
                    </div>
                  </div>
                </td>
                <td class="p-4">
                   @if (admin.role === 'superadmin') {
                     <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-wider">
                       Super Admin
                     </span>
                   } @else {
                     <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 text-[10px] font-black uppercase tracking-wider">
                       Admin
                     </span>
                   }
                </td>
                <td class="p-4 text-zinc-600">
                   {{ (admin.createdAt | date:'mediumDate') || 'N/A' }}
                </td>
                <td class="p-4 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <button (click)="viewAdminLogs(admin)" class="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Ver auditoría">
                       <mat-icon>security</mat-icon>
                    </button>
                    @if (admin.role !== 'superadmin' && currentUser()?.role === 'superadmin') {
                       <button (click)="revokeAdmin(admin)" class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Revocar permisos">
                          <mat-icon>person_remove</mat-icon>
                       </button>
                    } @else if (admin.role === 'superadmin') {
                       <span class="text-xs text-zinc-400 font-medium mr-2">Propietario</span>
                    }
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create Modal -->
    @if (isCreateModalOpen()) {
       <div class="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
         <div class="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
           <div class="flex justify-between items-center mb-6">
             <h3 class="text-xl font-bold text-zinc-900">Nuevo Administrador</h3>
             <button (click)="isCreateModalOpen.set(false)" class="text-zinc-400 hover:text-zinc-700 p-2"><mat-icon>close</mat-icon></button>
           </div>
           
           <div class="space-y-4 mb-6 text-sm">
             <div>
                <label for="admin-name" class="block font-bold text-zinc-900 mb-1">Nombre</label>
                <input id="admin-name" type="text" [(ngModel)]="newData.name" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
             </div>
             <div>
                <label for="admin-email" class="block font-bold text-zinc-900 mb-1">Email</label>
                <input id="admin-email" type="email" [(ngModel)]="newData.email" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
             </div>
             <div>
                <label for="admin-password" class="block font-bold text-zinc-900 mb-1">Contraseña (Temporal)</label>
                <div class="relative">
                  <input 
                    id="admin-password" 
                    [type]="showPassword() ? 'text' : 'password'" 
                    [(ngModel)]="newData.password" 
                    class="w-full pl-3 pr-10 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                  <button 
                    type="button"
                    (click)="showPassword.set(!showPassword())"
                    class="absolute inset-y-0 right-0 pr-2 flex items-center text-zinc-400 hover:text-zinc-600 transition-colors"
                  >
                    <mat-icon class="text-[18px] w-[18px] h-[18px]">
                      {{ showPassword() ? 'visibility_off' : 'visibility' }}
                    </mat-icon>
                  </button>
                </div>
             </div>
             <div>
                <label for="admin-role" class="block font-bold text-zinc-900 mb-1">Rol</label>
                <select id="admin-role" [(ngModel)]="newData.role" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="admin">Administrador</option>
                  <option value="superadmin">Super Administrador</option>
                </select>
             </div>
           </div>

           <div class="flex justify-end gap-3">
             <button (click)="isCreateModalOpen.set(false)" class="px-4 py-2 rounded-xl font-bold border border-zinc-300 text-zinc-700 hover:bg-zinc-50 transition-colors">Cancelar</button>
             <button (click)="createAdmin()" class="px-4 py-2 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors">Crear</button>
           </div>
         </div>
       </div>
    }
  `
})
export class AdminAdminsComponent implements OnInit {
  auth = inject(AuthService);
  adminOverlay = inject(AdminOverlayService);
  swal = inject(SweetAlertService);
  
  currentUser = this.auth.currentUser;

  ngOnInit() {
    this.auth.getAllUsers();
  }
  
  admins = computed(() => {
    return this.auth.allUsers().filter(u => u.role === 'admin' || u.role === 'superadmin');
  });

  isCreateModalOpen = signal(false);
  showPassword = signal(false);
  
  newData = { name: '', email: '', password: '', role: 'admin' as 'admin' | 'superadmin' };

  async openCreateModal() {
     if (this.currentUser()?.role !== 'superadmin') {
        this.swal.error('Acceso Denegado', 'Sólo el Super Administrador puede crear otros administradores.');
        return;
     }
     this.newData = { name: '', email: '', password: '', role: 'admin' };
     this.isCreateModalOpen.set(true);
  }

  viewAdminLogs(admin: User) {
    this.adminOverlay.logSearchTerm.set(admin.email);
    this.adminOverlay.activeTab.set('logs');
  }

  async createAdmin() {
     if (!this.newData.name || !this.newData.email || !this.newData.password) {
        this.swal.error('Error', 'Completa todos los campos obligatorios.');
        return;
     }

     const success = await this.auth.createUser(this.newData);
     if (success) {
       this.isCreateModalOpen.set(false);
       this.newData = { name: '', email: '', password: '', role: 'admin' };
       this.swal.toast('Administrador creado correctamente');
     } else {
       this.swal.error('Error', 'Hubo un error al crear el administrador. Verifica si el email ya existe.');
     }
  }

  async revokeAdmin(admin: User) {
     if (this.currentUser()?.role !== 'superadmin') {
        this.swal.error('Acceso Denegado', 'Sólo el Super Administrador puede revocar permisos.');
        return;
     }
     
     const confirm = await this.swal.confirm('¿Revocar permisos?', `¿Estás seguro de que deseas revocar los permisos de administrador a ${admin.name}? Pasará a ser un usuario normal.`);
     
     if (confirm) {
        const success = await this.auth.updateUserAdmin(admin.id, { role: 'student' });
        if (success) {
           this.swal.toast('Permisos revocados');
        } else {
           this.swal.error('Error', 'Hubo un error al revocar los permisos.');
        }
     }
  }
}

