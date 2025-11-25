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

@Component({
  selector: 'app-estadisticas',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './estadisticas.component.html',
  styleUrls: ['./estadisticas.component.css']
})
export class EstadisticasComponent implements OnInit {
  bajas: BajasPorMes[] = [];

  constructor(private appService: AppService) {}

  ngOnInit(): void {
    this.appService.getBajasPorMes().subscribe(data => {
      this.bajas = data;

      this.renderGraficaBajas();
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