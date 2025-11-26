import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { AppService } from '../app.module';

Chart.register(...registerables);

export interface BajasPorMes {
  mes: string;
  totalBajas: number;
}

export interface PagosPorMes{
  mes: string;
  totalPagos: number;
}

export interface SociosActivos{
  totalActivos: number;
}

export interface AltasPorMes{
  mes: string;
  totalAltas: number;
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

  constructor(private appService: AppService) {}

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
}