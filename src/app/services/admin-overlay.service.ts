import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AdminOverlayService {
  isOpen = signal(false);
  activeTab = signal<'overview'|'users'|'enrollments'|'admins'|'courses'|'lessons'|'settings'|'certificates'|'logs'>('overview');
  logSearchTerm = signal<string>('');
  
  toggle() {
    this.isOpen.set(!this.isOpen());
  }

  open() {
    this.isOpen.set(true);
  }

  close() {
    this.isOpen.set(false);
  }
}
