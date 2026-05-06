import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class SweetAlertService {
  
  async confirm(title: string, text: string, confirmButtonText: string = 'Confirmar', cancelButtonText: string = 'Cancelar') {
    const result = await Swal.fire({
      title,
      text,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#7c3aed', // Purple-600
      cancelButtonColor: '#94a3b8', // Slate-400
      confirmButtonText,
      cancelButtonText,
      reverseButtons: true,
      customClass: {
        popup: 'rounded-3xl',
        confirmButton: 'rounded-xl px-6 py-2 font-bold',
        cancelButton: 'rounded-xl px-6 py-2 font-bold'
      }
    });

    return result.isConfirmed;
  }

  async success(title: string, text: string = '') {
    return Swal.fire({
      title,
      text,
      icon: 'success',
      timer: 2000,
      showConfirmButton: false,
      customClass: {
        popup: 'rounded-3xl'
      }
    });
  }

  async error(title: string, text: string = '') {
    return Swal.fire({
      title,
      text,
      icon: 'error',
      customClass: {
        popup: 'rounded-3xl',
        confirmButton: 'rounded-xl px-6 py-2 font-bold'
      }
    });
  }

  async toast(title: string, icon: 'success' | 'error' | 'warning' | 'info' = 'success') {
    const Toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      },
      customClass: {
        popup: 'rounded-xl'
      }
    });

    return Toast.fire({
      icon,
      title
    });
  }

  async input(title: string, message: string, inputType: 'text' | 'number' | 'password' | 'email' | 'url' = 'text', defaultValue: string = ''): Promise<string | null> {
    const { value: text } = await Swal.fire({
      title,
      text: message,
      input: inputType,
      inputValue: defaultValue,
      showCancelButton: true,
      confirmButtonText: 'Confirmar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#7c3aed',
      cancelButtonColor: '#94a3b8',
      reverseButtons: true,
      customClass: {
        popup: 'rounded-3xl',
        confirmButton: 'rounded-xl px-6 py-2 font-bold',
        cancelButton: 'rounded-xl px-6 py-2 font-bold'
      }
    });
    return text !== undefined ? text : null;
  }

  loading(title: string, text: string = '') {
    Swal.fire({
      title,
      text,
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
      customClass: {
        popup: 'rounded-3xl'
      }
    });
  }

  close() {
    Swal.close();
  }
}
