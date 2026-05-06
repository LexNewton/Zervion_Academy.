import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';
import { AdminOverlayService } from '../services/admin-overlay.service';

interface LogEntry {
  id: number;
  user_id: string | null;
  user_name: string | null;
  user_role: string | null;
  email: string | null;
  action: string;
  status: string;
  ip_address: string | null;
  user_agent: string | null;
  timestamp: string;
}

@Component({
  selector: 'app-admin-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  template: `
    <div class="h-full flex flex-col bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-sm">
      <div class="p-8 border-b border-zinc-100 flex justify-between items-start">
        <div>
          <h2 class="text-2xl font-bold text-zinc-900 tracking-tight">Auditoría del Sistema</h2>
          <p class="text-zinc-500 mt-1">Registros de actividad, inicio de sesión y bloqueos</p>
        </div>
        <button (click)="loadLogs()" class="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-xl font-medium transition-colors flex items-center gap-2">
          <mat-icon class="text-[20px] w-5 h-5">refresh</mat-icon> Actualizar
        </button>
      </div>

      <div class="px-8 border-b border-zinc-100 py-4 bg-zinc-50/50 flex gap-4">
        <div class="flex-1 relative">
          <mat-icon class="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">search</mat-icon>
          <input [(ngModel)]="searchTerm" type="text" placeholder="Buscar por usuario o email..." 
                 class="w-full pl-10 pr-4 py-2 border border-zinc-300 bg-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-all">
        </div>
        <div>
          <select [(ngModel)]="filterAction" class="px-4 py-2 border border-zinc-300 bg-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-all">
            <option value="">Todas las acciones</option>
            <option value="login">Login</option>
            <option value="register">Registro</option>
          </select>
        </div>
        <div>
          <select [(ngModel)]="filterStatus" class="px-4 py-2 border border-zinc-300 bg-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-all">
            <option value="">Todos los estados</option>
            <option value="success">Éxito</option>
            <option value="failed">Fallido</option>
            <option value="blocked">Bloqueado</option>
          </select>
        </div>
        <div>
          <select [(ngModel)]="filterRole" class="px-4 py-2 border border-zinc-300 bg-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-all">
            <option value="">Todos los roles</option>
            <option value="admin">Administrador</option>
            <option value="superadmin">Super Admin</option>
            <option value="student">Estudiante</option>
          </select>
        </div>
      </div>

      <div class="flex-1 overflow-auto p-8">
        @if (isLoading()) {
          <div class="flex justify-center items-center py-12">
            <mat-icon class="animate-spin text-purple-600">autorenew</mat-icon>
            <span class="ml-2 text-zinc-500">Cargando registros...</span>
          </div>
        } @else if (filteredLogs().length === 0) {
          <div class="text-center py-12 border-2 border-dashed border-zinc-200 rounded-2xl bg-zinc-50">
            <mat-icon class="text-5xl text-zinc-400 mb-4 block mx-auto">history</mat-icon>
            <h3 class="text-lg font-bold text-zinc-900">No hay registros</h3>
            <p class="text-zinc-500">No se encontraron registros que coincidan con los filtros.</p>
          </div>
        } @else {
          <div class="overflow-x-auto rounded-xl border border-zinc-200">
            <table class="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr class="bg-zinc-50 border-b border-zinc-200">
                  <th class="py-3 px-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Fecha / Hora</th>
                  <th class="py-3 px-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Usuario / Email</th>
                  <th class="py-3 px-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Acción</th>
                  <th class="py-3 px-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Estado</th>
                  <th class="py-3 px-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">IP</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-zinc-100">
                @for (log of filteredLogs(); track log.id) {
                  <tr class="bg-white hover:bg-zinc-50 transition-colors">
                    <td class="py-3 px-4 text-sm text-zinc-600 whitespace-nowrap">
                      {{ log.timestamp | date:'medium' }}
                    </td>
                    <td class="py-3 px-4">
                      <div class="text-sm font-medium text-zinc-900">{{ log.user_name || log.email || 'Desconocido' }}</div>
                      <div class="flex items-center gap-2 mt-0.5">
                        @if(log.email) {
                          <span class="text-xs text-zinc-500">{{ log.email }}</span>
                        }
                        @if(log.user_role) {
                          <span class="inline-flex px-1.5 py-0.5 rounded bg-zinc-100 text-[10px] font-bold uppercase tracking-wider"
                                [ngClass]="{
                                  'bg-purple-100 text-purple-700': log.user_role === 'admin' || log.user_role === 'superadmin',
                                  'bg-blue-100 text-blue-700': log.user_role === 'student'
                                }">
                            {{ log.user_role }}
                          </span>
                        }
                      </div>
                    </td>
                    <td class="py-3 px-4">
                      <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-zinc-100 text-zinc-700 capitalize">
                        {{ log.action }}
                      </span>
                    </td>
                    <td class="py-3 px-4">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                            [ngClass]="{
                              'bg-green-100 text-green-700': log.status === 'success',
                              'bg-red-100 text-red-700': log.status === 'failed',
                              'bg-orange-100 text-orange-800 border border-orange-200': log.status === 'blocked'
                            }">
                        @if (log.status === 'success') { <mat-icon class="text-[12px] w-3 h-3">check_circle</mat-icon> }
                        @else if (log.status === 'failed') { <mat-icon class="text-[12px] w-3 h-3">cancel</mat-icon> }
                        @else if (log.status === 'blocked') { <mat-icon class="text-[12px] w-3 h-3">block</mat-icon> }
                        {{ log.status }}
                      </span>
                    </td>
                    <td class="py-3 px-4 text-sm text-zinc-500 font-mono flex flex-col gap-1">
                      <div class="flex items-center gap-1"><mat-icon class="text-[14px] w-3 h-3">my_location</mat-icon> {{ log.ip_address || 'N/A' }}</div>
                      <div class="text-xs text-zinc-400 max-w-[200px] truncate" [title]="log.user_agent"><mat-icon class="text-[14px] w-3 h-3">devices</mat-icon> {{ log.user_agent || 'N/A' }}</div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `
})
export class AdminLogsComponent implements OnInit {
  private http = inject(HttpClient);
  adminOverlay = inject(AdminOverlayService);

  logs = signal<LogEntry[]>([]);
  isLoading = signal<boolean>(true);

  get searchTerm() { return this.adminOverlay.logSearchTerm(); }
  set searchTerm(val: string) { this.adminOverlay.logSearchTerm.set(val); }

  filterAction = '';
  filterStatus = '';
  filterRole = '';

  ngOnInit() {
    this.loadLogs();
  }

  async loadLogs() {
    this.isLoading.set(true);
    try {
      const token = localStorage.getItem('proeduca_token');
      const response = await firstValueFrom(this.http.get<LogEntry[]>('/api/logs', {
        headers: { Authorization: `Bearer ${token}` }
      }));
      this.logs.set(response);
    } catch (e) {
      console.error('Error loading logs:', e);
    } finally {
      this.isLoading.set(false);
    }
  }

  filteredLogs() {
    return this.logs().filter(log => {
      const term = this.searchTerm.toLowerCase();
      const matchSearch = (log.user_name || '').toLowerCase().includes(term) || 
                          (log.email || '').toLowerCase().includes(term);
      const matchAction = this.filterAction ? log.action === this.filterAction : true;
      const matchStatus = this.filterStatus ? log.status === this.filterStatus : true;
      const matchRole = this.filterRole ? log.user_role === this.filterRole : true;
      return matchSearch && matchAction && matchStatus && matchRole;
    });
  }
}
