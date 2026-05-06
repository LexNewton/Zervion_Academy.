import { Injectable, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface AppSettings {
  siteName: string;
  siteLogo: string | null;
  aboutUsText: string;
  aboutUsImageUrl: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  footerDescription: string;
  theme: 'light' | 'dark';
  certificateAddress: string;
  certificateAdditionalInfo: string;
  socialInstagram: string;
  socialYoutube: string;
  socialFacebook: string;
}

@Injectable({
  providedIn: 'root'
})
export class AppSettingsService {
  private platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);

  private readonly defaultSettings: AppSettings = {
    siteName: 'Zervion Learning',
    siteLogo: null,
    aboutUsText: 'Somos una institución educativa comprometida con la excelencia y el desarrollo profesional continuo.',
    aboutUsImageUrl: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=2670&auto=format&fit=crop',
    contactEmail: 'informacion@proeduca.edu.do',
    contactPhone: '+1 (809) 555-0123',
    contactAddress: 'Av. Winston Churchill #123, Ensanche Piantini, Santo Domingo, D.N.',
    footerDescription: 'Formando el futuro de la educación profesional.',
    theme: 'light',
    certificateAddress: 'Av. Zervion #999, Edificio Innovación, Nivel 7',
    certificateAdditionalInfo: 'Este documento no requiere firma física. La validez puede ser comprobada mediante el código QR.',
    socialInstagram: 'https://www.instagram.com/cepva.oficial/',
    socialYoutube: 'https://www.youtube.com/@politecnicovirgendelaaltag126',
    socialFacebook: 'https://www.facebook.com/p/Centro-Educativo-Polit%C3%A9cnico-Virgen-de-la-Altagracia-100042235765826/'
  };

  settings = signal<AppSettings>(this.defaultSettings);

  constructor() {
    this.loadSettings();
  }

  // Accessors for convenience
  siteName = () => this.settings().siteName;
  siteLogo = () => this.settings().siteLogo;
  aboutUsText = () => this.settings().aboutUsText;
  aboutUsImageUrl = () => this.settings().aboutUsImageUrl;
  contactEmail = () => this.settings().contactEmail;
  contactPhone = () => this.settings().contactPhone;
  contactAddress = () => this.settings().contactAddress;
  footerDescription = () => this.settings().footerDescription;
  certificateAddress = () => this.settings().certificateAddress;
  certificateAdditionalInfo = () => this.settings().certificateAdditionalInfo;
  socialInstagram = () => this.settings().socialInstagram;
  socialYoutube = () => this.settings().socialYoutube;
  socialFacebook = () => this.settings().socialFacebook;

  theme = () => this.settings().theme;

  private loadSettings() {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('zervion_settings');
      if (stored) {
        this.settings.set({ ...this.defaultSettings, ...JSON.parse(stored) });
      }
      this.applyTheme(this.settings().theme);
      
      // Load from remote source to keep up to date
      this.fetchSettingsFromDB();
    }
  }

  private async fetchSettingsFromDB() {
    try {
      const response = await firstValueFrom(this.http.get<Record<string, string>>('/api/settings'));
      if (response && Object.keys(response).length > 0) {
        const mapped: Partial<AppSettings> = {
          siteName: response['siteName'],
          siteLogo: response['siteLogo'],
          aboutUsText: response['aboutUsText'],
          aboutUsImageUrl: response['aboutUsImageUrl'],
          contactEmail: response['contactEmail'],
          contactPhone: response['contactPhone'],
          contactAddress: response['contactAddress'],
          footerDescription: response['footerDescription'],
          theme: response['theme'] as 'light' | 'dark',
          certificateAddress: response['certificateAddress'],
          certificateAdditionalInfo: response['certificateAdditionalInfo'],
          socialInstagram: response['socialInstagram'],
          socialYoutube: response['socialYoutube'],
          socialFacebook: response['socialFacebook']
        };

        // Clean undefined manually
        Object.keys(mapped).forEach(key => {
          if ((mapped as any)[key] === undefined) {
            delete (mapped as any)[key];
          }
        });

        const updated = { ...this.settings(), ...mapped };
        this.settings.set(updated);
        localStorage.setItem('zervion_settings', JSON.stringify(updated));
        this.applyTheme(updated.theme);
      }
    } catch (e) {
      console.error('No se pudieron obtener configuraciones del servidor');
    }
  }

  async updateSettings(newSettings: Partial<AppSettings>) {
    const updated = { ...this.settings(), ...newSettings };
    // update locally for instant preview
    this.settings.set(updated);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('zervion_settings', JSON.stringify(updated));
      this.applyTheme(updated.theme);
    }
    
    // Save to remote source via auth token check
    try {
      const token = localStorage.getItem('proeduca_token');
      if (token) {
        // Flatten the app settings to key-value
        await firstValueFrom(this.http.post('/api/settings', updated, {
          headers: { Authorization: `Bearer ${token}` }
        }));
      }
    } catch (e) {
      console.error('Error al guardar configuraciones en base de datos', e);
    }
  }

  private applyTheme(theme: string) {
    if (theme === 'dark') {
      document.body.classList.add('theme-dark');
      document.body.classList.remove('theme-light');
    } else {
      document.body.classList.add('theme-light');
      document.body.classList.remove('theme-dark');
    }
  }
}

