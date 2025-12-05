import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { debounceTime, Subject } from 'rxjs';
import { AppService } from '../app.module';
import * as bootstrap from 'bootstrap';

// Modelo de socio (igual que en socios)
export interface Socio {
  socioID: number;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  email: string;
  alCorriente: boolean;
  fechaPago?: string;
  fechaRegistro?: string;
}

// Modelo de pago (con nombres que coinciden con el backend)
export interface Pago {
  fechaPago: string;
  monto: number;
  metodoPago: string;
  alCorriente: boolean;
  fechaRegistro?: string;
}

export interface Visita {
  numeroPersonas: number;
  totalRecaudado: number;
  fechaVisita: string;
}


@Component({
  selector: 'app-pagos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule
  ],
  templateUrl: './pagos.component.html',
  styleUrls: ['./pagos.component.css']
})
export class PagosComponent implements OnInit {
  socios: Socio[] = [];
  terminoBusqueda = '';
  private busquedaSubject = new Subject<string>();

  // Modal de pagos
  modalPagosVisible = false;
  socioConPagos: Socio | null = null;
  historialPagos: Pago[] = [];
  ultimoPago: Pago | null = null;
  nuevoPago: Partial<Pago> = {
    fechaPago: '',
    monto: 0,
    metodoPago: '',
    alCorriente: false
  };

  historialVisitas: Visita[] = [];
  numPersonas: number = 0;
  precioVisita: number = 40;
  totalVisitas: number = 0;


  hoy: string = new Date().toISOString().split('T')[0];
  maxAdelanto: string;


  constructor(private appService: AppService, private http: HttpClient, private router: Router) {
    const limite = new Date();
    limite.setMonth(limite.getMonth() + 1);
    this.maxAdelanto = limite.toISOString().split('T')[0];
   }


  ngOnInit(): void {
    this.cargarSocios();


    // Buscador con debounce
    this.busquedaSubject.pipe(
      debounceTime(300)
    ).subscribe(query => {
      const limpio = query.trim();
      if (limpio === '') {
        this.cargarSocios();
      } else {
        this.appService.buscarSocios(limpio)
          .subscribe(result => this.socios = result);
      }
    });
  }

  onBusquedaChange(valor: string) {
    this.busquedaSubject.next(valor);
  }

  cargarSocios(): void {
    this.appService.getSocios().subscribe({
      next: (data) => this.socios = data,
      error: (err) => console.error('Error al cargar socios:', err)
    });
  }

  // Abrir modal de pagos
  abrirModalPagos(socio: Socio): void {
    this.socioConPagos = socio;
    this.modalPagosVisible = true;
    document.body.classList.add('modal-open');

    // Cargar historial de pagos desde el backend
    this.appService.getPagosPorSocio(socio.socioID).subscribe({
      next: (pagos) => {
        this.historialPagos = pagos;
        this.ultimoPago = pagos.length > 0 ? pagos[pagos.length - 1] : null;
      },
      error: (err) => console.error('Error al cargar pagos:', err)
    });
  }

  cerrarModalPagos(): void {
    this.modalPagosVisible = false;
    this.socioConPagos = null;
    this.historialPagos = [];
    this.ultimoPago = null;
    this.nuevoPago = {
      fechaPago: '',
      monto: 0,
      metodoPago: '',
      alCorriente: false
    };
    document.body.classList.remove('modal-open');
  }

  confirmarPago(): void {
  if (!this.socioConPagos || !this.nuevoPago.fechaPago || !this.nuevoPago.monto || !this.nuevoPago.metodoPago) {
    return;
  }

  const fechaSeleccionada = new Date(this.nuevoPago.fechaPago);

  // Validar que no sea antes de la fecha de registro
  if (this.socioConPagos.fechaRegistro) {
    const fechaRegistro = new Date(this.socioConPagos.fechaRegistro);
    if (fechaSeleccionada < fechaRegistro) {
      alert("La fecha de pago no puede ser anterior a la fecha de registro del socio.");
      return;
    }
  }

  // Validar que no sea demasiado futura (ej. más de 1 mes adelantado)
  const maxAdelanto = new Date();
  maxAdelanto.setMonth(maxAdelanto.getMonth() + 1);
  if (fechaSeleccionada > maxAdelanto) {
    alert("La fecha de pago no puede ser más de un mes en el futuro.");
    return;
  }

  const pago: Pago = {
    fechaPago: this.nuevoPago.fechaPago!,
    monto: this.nuevoPago.monto!,
    metodoPago: this.nuevoPago.metodoPago!,
    alCorriente: true,
    fechaRegistro: this.socioConPagos.fechaRegistro
  };

  this.appService.registrarPago(this.socioConPagos.socioID, pago).subscribe({
    next: () => {
      this.appService.getPagosPorSocio(this.socioConPagos!.socioID).subscribe({
        next: (pagos) => {
          this.historialPagos = pagos;
          this.ultimoPago = pagos.length > 0 ? pagos[pagos.length - 1] : null;
        }
      });
      this.cargarSocios();
      this.nuevoPago = { fechaPago: '', monto: 0, metodoPago: '', alCorriente: false };
      console.log('Pago registrado correctamente');
    },
    error: (err) => console.error('Error al registrar pago:', err)
  });
}

  calcularTotalVisitas(): void {
    this.totalVisitas = this.numPersonas * this.precioVisita;
  }

  guardarVisitas(): void {
    const visitaDto = {
      numeroPersonas: this.numPersonas,
      totalRecaudado: this.totalVisitas,
      fechaVisita: new Date().toISOString()
    };

    this.appService.registrarVisita(visitaDto).subscribe({
      next: () => {
        console.log("Visita registrada en BD");
        this.cerrarModalVisitas();
        this.cargarSocios();

        // Mostrar modal de confirmación
        const confirmModalEl = document.getElementById('confirmacionModal');
        if (confirmModalEl) {
          const confirmModal = new bootstrap.Modal(confirmModalEl);
          confirmModal.show();

          // Ocultar automáticamente después de 2 segundos
          setTimeout(() => confirmModal.hide(), 2000);
        }
      },
      error: (err) => console.error("Error al registrar visita:", err)
    });
  }


  cerrarModalVisitas(): void {
    this.numPersonas = 0;
    this.totalVisitas = 0;

    const modalElement = document.getElementById('visitasModal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      if (modal) {
        modal.hide();
      }
    }

    document.body.classList.remove('modal-open');
    const backdrops = document.getElementsByClassName('modal-backdrop');
    while (backdrops.length > 0) {
      backdrops[0].parentNode?.removeChild(backdrops[0]);
    }
  }

  cerrarSesion() {
    localStorage.removeItem('token'); // Limpias sesión
    this.router.navigate(['/login']); // Rediriges al login
  }


}