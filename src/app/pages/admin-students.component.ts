import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { CourseService } from '../services/course.service';
import { AdminOverlayService } from '../services/admin-overlay.service';
import { User, EnrolledCourse, Course } from '../models/types';
import { MatIconModule } from '@angular/material/icon';
import { UpperCasePipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SweetAlertService } from '../services/sweet-alert.service';

@Component({
  selector: 'app-admin-students',
  standalone: true,
  imports: [MatIconModule, UpperCasePipe, DatePipe, FormsModule],
  template: `
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-zinc-900">Gestión de Usuarios</h1>
      <p class="text-zinc-500 mt-1">Consulta y administra los usuarios registrados en la plataforma</p>
    </div>

    <!-- Users Table -->
    <div class="bg-white rounded-3xl shadow-sm border border-zinc-100 overflow-hidden">
      <div class="p-6 border-b border-zinc-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 class="text-xl font-bold text-zinc-900">Todos los Usuarios</h2>
        <div class="relative w-full md:w-auto">
          <mat-icon class="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">search</mat-icon>
          <input type="text" [(ngModel)]="searchQuery" (input)="filterUsers()" placeholder="Buscar usuario (nombre, email)..." class="w-full md:w-80 pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
        </div>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wider">
              <th class="p-4 font-semibold">Usuario</th>
              <th class="p-4 font-semibold">Estado</th>
              <th class="p-4 font-semibold">Registro</th>
              <th class="p-4 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-zinc-100 text-sm">
            @for (user of filteredUsers(); track user.id) {
              <tr class="hover:bg-zinc-50 transition-colors">
                <td class="p-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold shrink-0">
                      {{ user.name.charAt(0) | uppercase }}
                    </div>
                    <div>
                      <span class="font-bold text-zinc-900 block">{{ user.name }}</span>
                      <span class="text-zinc-500">{{ user.email }}</span>
                    </div>
                  </div>
                </td>
                <td class="p-4">
                  @if (user.status === 'blocked') {
                    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                       <mat-icon class="text-[14px] w-[14px] h-[14px]">block</mat-icon> Bloqueado
                    </span>
                  } @else {
                    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold">
                       <mat-icon class="text-[14px] w-[14px] h-[14px]">check_circle</mat-icon> Activo
                    </span>
                  }
                </td>
                <td class="p-4 text-zinc-600">
                  {{ (user.createdAt | date:'mediumDate') || 'N/A' }}
                </td>
                <td class="p-4 text-right">
                  <div class="flex items-center justify-end gap-2">
                     <button (click)="viewStudentLogs(user)" class="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Ver auditoría">
                       <mat-icon>security</mat-icon>
                     </button>
                     <button (click)="openDetailModal(user)" class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Ver progreso">
                       <mat-icon>visibility</mat-icon>
                     </button>
                     <button (click)="toggleBlock(user)" class="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" [title]="user.status === 'blocked' ? 'Desbloquear' : 'Bloquear'">
                       <mat-icon>{{ user.status === 'blocked' ? 'lock_open' : 'lock' }}</mat-icon>
                     </button>
                     <button (click)="openEditModal(user)" class="p-2 text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors" title="Editar">
                       <mat-icon>edit</mat-icon>
                     </button>
                     <button (click)="deleteUser(user)" class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                       <mat-icon>delete</mat-icon>
                     </button>
                  </div>
                </td>
              </tr>
            }
            @if (filteredUsers().length === 0) {
              <tr>
                <td colspan="4" class="p-8 text-center text-zinc-500">No se encontraron usuarios.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- User Detail Modal (Progreso) -->
    @if (selectedUser()) {
      <div class="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div class="bg-white rounded-3xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
          <div class="flex justify-between items-start mb-6">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-2xl shrink-0">
                {{ selectedUser()?.name?.charAt(0) | uppercase }}
              </div>
              <div>
                <h3 class="text-2xl font-bold text-zinc-900">{{ selectedUser()?.name }}</h3>
                <p class="text-zinc-500">{{ selectedUser()?.email }}</p>
              </div>
            </div>
            <button (click)="selectedUser.set(null)" class="text-zinc-400 hover:text-zinc-700 p-2"><mat-icon>close</mat-icon></button>
          </div>

          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div class="bg-zinc-50 p-4 rounded-2xl border border-zinc-100 text-center">
              <p class="text-xs font-bold text-zinc-500 uppercase">Cursos Inscritos</p>
              <p class="text-2xl font-bold text-zinc-900 mt-1">{{ selectedUser()?.enrolledCourses?.length || 0 }}</p>
            </div>
            <div class="bg-zinc-50 p-4 rounded-2xl border border-zinc-100 text-center">
              <p class="text-xs font-bold text-zinc-500 uppercase">Completados</p>
              <p class="text-2xl font-bold text-green-600 mt-1">{{ countCompleted(selectedUser()!) }}</p>
            </div>
          </div>

          <h4 class="text-lg font-bold text-zinc-900 mb-4">Progreso por Curso</h4>
          @if (selectedUser()?.enrolledCourses?.length) {
            <div class="space-y-4">
              @for (enrollment of selectedUser()?.enrolledCourses; track enrollment.courseId) {
                <div class="border border-zinc-200 rounded-2xl p-4">
                   <div class="flex justify-between items-center mb-3">
                     <h5 class="font-bold text-zinc-900">{{ getCourseName(enrollment.courseId) }}</h5>
                     <span class="px-2 py-1 bg-zinc-100 rounded text-xs font-semibold text-zinc-700">Nota: {{ enrollment.grade }}/100</span>
                   </div>
                   
                   <div class="mb-4">
                     <div class="flex justify-between text-xs mb-1">
                       <span class="font-medium text-zinc-600">Progreso General</span>
                       <span class="font-bold text-zinc-900">{{ enrollment.progress }}%</span>
                     </div>
                     <div class="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
                       <div class="h-full bg-green-500 rounded-full" [style.width.%]="enrollment.progress"></div>
                     </div>
                   </div>

                   <div class="flex gap-2 pt-4 border-t border-zinc-100">
                      <button (click)="forceComplete(selectedUser()!, enrollment)" class="flex-1 text-xs font-bold px-3 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-xl transition-colors">Modificar Progreso</button>
                      <button (click)="forceGrade(selectedUser()!, enrollment)" class="flex-1 text-xs font-bold px-3 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl transition-colors">Modificar Nota</button>
                   </div>
                </div>
              }
            </div>
          } @else {
            <p class="text-zinc-500 italic pb-8">No está inscrito en ningún curso.</p>
          }
        </div>
      </div>
    }

    <!-- Edit User Modal -->
    @if (editingUser()) {
       <div class="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
         <div class="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
           <div class="flex justify-between items-center mb-6">
             <h3 class="text-xl font-bold text-zinc-900">Editar Usuario</h3>
             <button (click)="editingUser.set(null)" class="text-zinc-400 hover:text-zinc-700 p-2"><mat-icon>close</mat-icon></button>
           </div>
           
           <div class="space-y-4 mb-6">
             <div>
               <label class="block text-sm font-bold text-zinc-900 mb-1">Nombre</label>
               <input type="text" [(ngModel)]="editData.name" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
             </div>
             <div>
               <label class="block text-sm font-bold text-zinc-900 mb-1">Email</label>
               <input type="email" [(ngModel)]="editData.email" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
             </div>
           </div>

           <div class="flex justify-end gap-3">
             <button (click)="editingUser.set(null)" class="px-4 py-2 rounded-xl font-bold border border-zinc-300 text-zinc-700 hover:bg-zinc-50 transition-colors">Cancelar</button>
             <button (click)="saveUser()" class="px-4 py-2 rounded-xl font-bold bg-purple-600 text-white hover:bg-purple-700 transition-colors">Guardar Cambios</button>
           </div>
         </div>
       </div>
    }
  `
})
export class AdminStudentsComponent implements OnInit {
  auth = inject(AuthService);
  courseService = inject(CourseService);
  adminOverlay = inject(AdminOverlayService);
  swal = inject(SweetAlertService);
  
  users = this.auth.allUsers;
  searchQuery = '';
  
  selectedUser = signal<User | null>(null);
  editingUser = signal<User | null>(null);
  editData = { name: '', email: '' };

  ngOnInit() {
    this.auth.getAllUsers();
  }

  filteredUsers = computed(() => {
    const query = this.searchQuery.toLowerCase().trim();
    const allUsers = this.users(); 
    if (!query) return allUsers;
    return allUsers.filter(u => 
      u.name.toLowerCase().includes(query) || 
      u.email.toLowerCase().includes(query)
    );
  });

  filterUsers() {}

  countCompleted(user: User): number {
    return user.enrolledCourses.filter(c => c.progress === 100).length;
  }

  getCourseName(courseId: string): string {
    const course = this.courseService.getCourseById(courseId);
    return course ? course.title : 'Curso Desconocido';
  }

  openDetailModal(user: User) {
    this.selectedUser.set(user);
  }

  viewStudentLogs(user: User) {
    this.adminOverlay.logSearchTerm.set(user.email);
    this.adminOverlay.activeTab.set('logs');
  }

  openEditModal(user: User) {
    this.editData = { name: user.name, email: user.email };
    this.editingUser.set(user);
  }

  async saveUser() {
    const userToEdit = this.editingUser();
    if (userToEdit) {
       const confirm = await this.swal.confirm('¿Guardar cambios?', `Estás actualizando la información de ${userToEdit.name}`);
       if (!confirm) return;

       const success = await this.auth.updateUserAdmin(userToEdit.id, { name: this.editData.name, email: this.editData.email });
       if (success) {
         this.editingUser.set(null);
         this.swal.toast('Usuario actualizado correctamente');
       } else {
         this.swal.error('Error', 'No se pudo actualizar el usuario.');
       }
    }
  }

  async deleteUser(user: User) {
     const confirm = await this.swal.confirm('¿Eliminar usuario?', `¿Estás seguro de que deseas eliminar a ${user.name}? Esta acción no se puede deshacer.`);
     if (confirm) {
        const success = await this.auth.deleteUser(user.id);
        if (success) {
          this.swal.toast('Usuario eliminado');
        } else {
          this.swal.error('Error', 'No se pudo eliminar el usuario.');
        }
     }
  }

  async toggleBlock(user: User) {
     const isBlocked = user.status === 'blocked';
     const title = isBlocked ? '¿Desbloquear usuario?' : '¿Bloquear usuario?';
     const confirm = await this.swal.confirm(title, `¿Deseas ${isBlocked ? 'reactivar' : 'bloquear'} la cuenta de ${user.name}?`);
     
     if (confirm) {
        const status = isBlocked ? 'active' : 'blocked';
        const success = await this.auth.updateUserAdmin(user.id, { status });
        if (success) {
          this.swal.toast(isBlocked ? 'Usuario reactivado' : 'Usuario bloqueado');
        } else {
          this.swal.error('Error', 'No se pudo cambiar el estado del usuario.');
        }
     }
  }

  async forceComplete(user: User, enrollment: EnrolledCourse) {
     const val = await this.swal.input('Modificar Progreso', `Ingresa el nuevo progreso para "${this.getCourseName(enrollment.courseId)}" (0-100):`, 'number', enrollment.progress.toString());
     if (val !== null) {
       const progress = parseInt(val, 10);
       if (!isNaN(progress) && progress >= 0 && progress <= 100) {
          const users = this.auth.allUsers();
          const userIdx = users.findIndex(u => u.id === user.id);
          if (userIdx !== -1) {
             const u = users[userIdx];
             const cIdx = u.enrolledCourses.findIndex(c => c.courseId === enrollment.courseId);
             if (cIdx !== -1) {
                u.enrolledCourses[cIdx].progress = progress;
                this.auth.allUsers.set([...users]);
                if (this.selectedUser()?.id === user.id) this.selectedUser.set({...u});
                this.swal.toast('Progreso actualizado');
             }
          }
       }
     }
  }

  async forceGrade(user: User, enrollment: EnrolledCourse) {
     const gradeStr = await this.swal.input('Modificar Nota', `Ingresa la nueva nota para "${this.getCourseName(enrollment.courseId)}" (0-100):`, 'number', enrollment.grade?.toString() || '0');
     if (gradeStr !== null) {
        const num = parseInt(gradeStr, 10);
        if (!isNaN(num) && num >= 0 && num <= 100) {
           const users = this.auth.allUsers();
           const userIdx = users.findIndex(u => u.id === user.id);
           if (userIdx !== -1) {
              const u = users[userIdx];
              const cIdx = u.enrolledCourses.findIndex(c => c.courseId === enrollment.courseId);
              if (cIdx !== -1) {
                 u.enrolledCourses[cIdx].grade = num;
                 this.auth.allUsers.set([...users]);
                 if (this.selectedUser()?.id === user.id) this.selectedUser.set({...u});
                 this.swal.toast('Nota actualizada');
              }
           }
        }
     }
  }
}

