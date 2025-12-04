import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { AppService } from '../app.module';

Chart.register(...registerables);

export interface BajasPorMes {
  mes: string;
  totalBajas: number;
}

export interface PagosPorMes {
  mes: string;
  totalPagos: number;
}

export interface SociosActivos {
  totalActivos: number;
}

export interface AltasPorMes {
  mes: string;
  totalAltas: number;
}

export interface GananciaProductos {
  mes: number;
  año: number;
  gananciaNeta: number;
}

export interface IngresosVisitas {
  mes: number;
  año: number;
  totalRecaudado: number;
}


@Component({
  selector: 'app-estadisticas',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './estadisticas.component.html',
  styleUrls: ['./estadisticas.component.css']
})

export class EstadisticasComponent implements OnInit {
  bajas: BajasPorMes[] = [];
  pagos: PagosPorMes[] = [];
  sociosActivos: SociosActivos[] = [];
  altas: AltasPorMes[] = [];
  ingresosVisitas: IngresosVisitas[] = [];

  constructor(private appService: AppService, private router: Router) { }

  ngOnInit(): void {
    this.appService.getBajasPorMes().subscribe(data => {
      this.bajas = data;
      this.renderGraficaBajas();
    });

    this.appService.getPagosPorMes().subscribe(data => {
      this.pagos = data;
      this.renderGraficaPagos();
    });

    this.appService.getSociosActivos().subscribe(data => {
      this.sociosActivos = data;
      this.renderGraficaSociosActivos();
    });

    this.appService.getAltasPorMes().subscribe(data => {
      this.altas = data;
      this.renderGraficaAltas();
    });

    this.appService.getGananciaProductos().subscribe(data => {
      this.renderGraficaGanancia(data);
    });

    this.appService.getIngresosVisitas().subscribe(data => {
      this.ingresosVisitas = data;
      this.renderGraficaIngresosVisitas();
    });


  }

  renderGraficaIngresosVisitas(): void {
    const ctx = document.getElementById('graficaIngresosVisitas') as HTMLCanvasElement;
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.ingresosVisitas.map(x => `${x.mes}/${x.año}`),
        datasets: [{
          label: 'Ingresos Visitas',
          data: this.ingresosVisitas.map(x => x.totalRecaudado),
          backgroundColor: '#ffc107',
          borderColor: '#ff9800',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: true },
          title: { display: true, text: 'Ingresos Visitas' }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }

  renderGraficaAltas(): void {
    const ctx = document.getElementById('graficaAltas') as HTMLCanvasElement;
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.altas.map(x => x.mes),
        datasets: [{
          label: 'Altas por mes',
          data: this.altas.map(x => x.totalAltas),
          backgroundColor: '#198754'
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: true },
          title: { display: true, text: 'Altas por mes' }
        }
      }
    });
  }

  renderGraficaSociosActivos(): void {
    const ctx = document.getElementById('graficaSocios') as HTMLCanvasElement;
    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Socios activos'],
        datasets: [{
          label: 'Socios activos',
          data: [this.sociosActivos[0]?.totalActivos || 0],
          backgroundColor: ['#13d0ffff']
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: true },
          title: { display: true, text: 'Socios activos' }
        }
      }
    });
  }


  renderGraficaPagos(): void {
    const ctx = document.getElementById('graficaPagos') as HTMLCanvasElement;
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.pagos.map(x => x.mes),
        datasets: [{
          label: 'Pagos por mes',
          data: this.pagos.map(x => x.totalPagos),
          backgroundColor: '#0d6efd'
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: true },
          title: { display: true, text: 'Pagos por mes' }
        }
      }
    });
  }


  renderGraficaBajas(): void {
    const ctx = document.getElementById('graficaBajas') as HTMLCanvasElement;
    if (!ctx) {
      console.error('No se encontró el canvas con id graficaBajas');
      return;
    }

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.bajas.map(x => x.mes),
        datasets: [{
          label: 'Bajas por mes',
          data: this.bajas.map(x => x.totalBajas),
          backgroundColor: '#dc3545'
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: true },
          title: { display: true, text: 'Bajas por mes' }
        }
      }
    });
  }

  cerrarSesion() {
    // Limpias el token o cualquier dato de sesión
    localStorage.removeItem('token');

    // Rediriges al login
    this.router.navigate(['/login']);
  }

  renderGraficaGanancia(data: GananciaProductos[]): void {
    const ctx = document.getElementById('graficaGanancia') as HTMLCanvasElement;
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(x => `${x.mes}/${x.año}`),
        datasets: [{
          label: 'Ganancia de Productos',
          data: data.map(x => x.gananciaNeta),
          backgroundColor: 'rgba(40, 167, 69, 0.7)',
          borderColor: 'rgba(40, 167, 69, 1)',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: true },
          title: { display: true, text: 'Ganancia de Productos' }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }

}