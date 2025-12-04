import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AppService } from '../app.module';

export interface HorarioPersonal {
  horarioID?: number;
  nombre: string;
  apellido: string;
  horaInicio: string;
  horaFin: string;
  colorHex: string;
  dia: string;
  turno: string;
  fecha: string;
}

function obtenerDiaSemana(fecha: string): string {
  const dias = ['domingo','lunes','martes','miercoles','jueves','viernes','sabado'];
  const d = new Date(fecha);
  return dias[d.getDay()];
}

@Component({
  selector: 'app-personal',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './personal.component.html',
  styleUrls: ['./personal.component.css']
})
export class PersonalComponent implements OnInit {
  horarios: HorarioPersonal[] = [];
  horariosAgrupados: any[] = [];

  nuevoHorario: HorarioPersonal = {
    nombre: '',
    apellido: '',
    horaInicio: '',
    horaFin: '',
    colorHex: '#198754',
    dia: '',
    turno: 'Mañana',
    fecha: ''
  };

  diasSemana: { clave: string, nombre: string, fecha: string }[] = [];

  mostrarModal = false;

  constructor(private appService: AppService, private router: Router) { }

  ngOnInit(): void {
    this.generarSemanaActual();
    this.cargarHorarios();
  }

  generarSemanaActual(): void {
  this.diasSemana = [];
  const hoy = new Date();
  const dias = [
    { clave: 'domingo', nombre: 'Domingo' },
    { clave: 'lunes', nombre: 'Lunes' },
    { clave: 'martes', nombre: 'Martes' },
    { clave: 'miercoles', nombre: 'Miércoles' },
    { clave: 'jueves', nombre: 'Jueves' },
    { clave: 'viernes', nombre: 'Viernes' },
    { clave: 'sabado', nombre: 'Sábado' }
  ];

  for (let i = 0; i < 7; i++) {
    const d = new Date(hoy);
    d.setDate(hoy.getDate() + i);
    const dia = dias[d.getDay()];
    this.diasSemana.push({
      clave: dia.clave,
      nombre: dia.nombre,
      fecha: d.toLocaleDateString()
    });
  }
}

  cargarHorarios(): void {
  this.appService.getHorarios().subscribe((data: HorarioPersonal[]) => {
    const horariosConDia = data.map(h => ({
      ...h,
      dia: h.fecha ? obtenerDiaSemana(h.fecha) : ''
    }));
    this.horarios = horariosConDia;
    this.horariosAgrupados = this.agruparPorEmpleado(horariosConDia);
  });
}

  agregarHorario(): void {
    if (!this.nuevoHorario.fecha) {
      this.mostrarModal = true;
      return;
    }

    const hoy = new Date();
    const fechaSeleccionada = new Date(this.nuevoHorario.fecha);
    hoy.setHours(0,0,0,0);
    fechaSeleccionada.setHours(0,0,0,0);

    if (fechaSeleccionada < hoy) {
      this.mostrarModal = true;
      return;
    }

    this.nuevoHorario.dia = obtenerDiaSemana(this.nuevoHorario.fecha);

    this.appService.crearHorario(this.nuevoHorario).subscribe(() => {
      this.cargarHorarios();
      this.nuevoHorario = {
        nombre: '',
        apellido: '',
        horaInicio: '',
        horaFin: '',
        colorHex: '#198754',
        turno: 'Mañana',
        fecha: '',
        dia: ''
      };
    });
  }

  cerrarModal(): void {
    this.mostrarModal = false;
  }

  agruparPorEmpleado(horarios: HorarioPersonal[]): any[] {
    const empleadosMap = new Map<string, any>();

    horarios.forEach(h => {
      const key = `${h.nombre}_${h.apellido}`;
      if (!empleadosMap.has(key)) {
        empleadosMap.set(key, {
          nombre: h.nombre,
          apellido: h.apellido,
          lunes: null,
          martes: null,
          miercoles: null,
          jueves: null,
          viernes: null,
          sabado: null,
          domingo: null
        });
      }

      const grupo = empleadosMap.get(key);
      const dia = h.dia?.toLowerCase();
      if (grupo.hasOwnProperty(dia)) {
        grupo[dia] = h;
      }
    });

    return Array.from(empleadosMap.values());
  }

  asignarDiaYTurno(horarios: any[]): HorarioPersonal[] {
    return horarios.map((h) => {
      const hora = parseInt(h.horaInicio.split(':')[0], 10);
      let turno = 'Noche';
      if (hora >= 6 && hora < 14) turno = 'Mañana';
      else if (hora >= 14 && hora < 22) turno = 'Tarde';

      return {
        ...h,
        dia: h.fecha ? obtenerDiaSemana(h.fecha) : h.dia,
        turno
      };
    });
  }

  cerrarSesion() {
    localStorage.removeItem('token'); // Limpias sesión
    this.router.navigate(['/login']); // Rediriges al login
  }

}