import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

Chart.register(...registerables);

// Interfaces
export interface Producto {
  productoID: number;
  nombre: string;
  marca: string;
  presentacion: string;
  categoria: string;
  stockActual: number;
  precioCompra: number;
  precioVenta: number;
  fechaIngreso: string;
  caducidad?: string;
  proveedor?: string;
  estado: string;
}

export interface MovimientoInventario {
  movimientoID?: number;
  productoID: number;
  tipoMovimiento: string; // Entrada / Salida
  cantidad: number;
  fechaMovimiento?: string;
  observaciones?: string;
  usuario?: string;
}


@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './inventario.component.html',
  styleUrls: ['./inventario.component.css']
})
export class InventarioComponent implements OnInit {
  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];
  historialMovimientos: MovimientoInventario[] = [];

  terminoBusqueda: string = '';
  modalMovimientoVisible: boolean = false;
  productoSeleccionado: Producto | null = null;

  nuevoMovimiento: MovimientoInventario = {
    productoID: 0,
    tipoMovimiento: 'Entrada',
    cantidad: 0,
    observaciones: '',
    usuario: 'Admin'
  };

  nuevoProducto: Omit<Producto, 'productoID' | 'movimientos'> = {
  nombre: '',
  marca: '',
  presentacion: '',
  categoria: '',
  stockActual: 0,
  precioCompra: 0,
  precioVenta: 0,
  fechaIngreso: new Date().toISOString(),
  estado: 'Activo'
};


  private apiUrl = 'https://localhost:7140/api/inventario';

  constructor(private http: HttpClient, private router: Router) { }

  ngOnInit(): void {
    this.getProductos();
  }

  // Obtener productos
  getProductos(): void {
    this.http.get<Producto[]>(`${this.apiUrl}/productos`).subscribe({
      next: (data) => {
        this.productos = data;
        this.productosFiltrados = data;
        this.renderGraficaStock();
      },
      error: (err) => {
        console.error('Error al cargar productos', err);
      }
    });
  }

  // Buscar producto
  onBusquedaChange(termino: string): void {
    const texto = termino.toLowerCase();
    this.productosFiltrados = this.productos.filter(p =>
      p.nombre.toLowerCase().includes(texto) ||
      p.marca?.toLowerCase().includes(texto) ||
      p.categoria?.toLowerCase().includes(texto)
    );
  }

  confirmarAgregar(): void {
    this.http.post<Producto>(`${this.apiUrl}/productos`, this.nuevoProducto).subscribe({
      next: (nuevo) => {
        this.productos.push(nuevo);
        this.productosFiltrados = this.productos;
        this.cerrarModalAgregar();
      },
      error: (err) => {
        console.error('Error al agregar producto', err);
      }
    });
  }

  modalAgregarVisible: boolean = false;

  accionBoton(): void {
    this.modalAgregarVisible = true;
  }

  cerrarModalAgregar(): void {
    this.modalAgregarVisible = false;
  }

  // 🔹 Abrir modal de movimiento
  abrirModalMovimiento(producto: Producto): void {
    this.productoSeleccionado = producto;
    this.nuevoMovimiento = {
      productoID: producto.productoID,
      tipoMovimiento: 'Entrada',
      cantidad: 0,
      observaciones: '',
      usuario: 'Admin'
    };
    this.getHistorialMovimientos(producto.productoID);
    this.modalMovimientoVisible = true;
  }

  // Cerrar modal
  cerrarModalMovimiento(): void {
    this.modalMovimientoVisible = false;
    this.productoSeleccionado = null;
    this.historialMovimientos = [];
  }

  // Confirmar movimiento
  confirmarMovimiento(): void {
    this.http.post<MovimientoInventario>(`${this.apiUrl}/movimientos`, this.nuevoMovimiento).subscribe({
      next: () => {
        this.getProductos();
        this.cerrarModalMovimiento();
      },
      error: (err) => {
        console.error('Error al registrar movimiento', err);
      }
    });
  }

  // Obtener historial de movimientos
  getHistorialMovimientos(productoID: number): void {
    this.http.get<MovimientoInventario[]>(`${this.apiUrl}/movimientos?productoID=${productoID}`).subscribe({
      next: (data) => {
        this.historialMovimientos = data;
      },
      error: (err) => {
        console.error('Error al cargar historial de movimientos', err);
      }
    });
  }

  // Renderizar gráfica de stock por categoría
  renderGraficaStock(): void {
    const ctx = document.getElementById('graficaStock') as HTMLCanvasElement;
    if (!ctx) {
      console.error('No se encontró el canvas con id graficaStock');
      return;
    }

    const categorias = [...new Set(this.productos.map(p => p.categoria))];
    const stockPorCategoria = categorias.map(cat =>
      this.productos.filter(p => p.categoria === cat)
        .reduce((sum, p) => sum + p.stockActual, 0)
    );

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: categorias,
        datasets: [{
          label: 'Stock por categoría',
          data: stockPorCategoria,
          backgroundColor: '#0dcaf0'
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: true },
          title: { display: true, text: 'Inventario por categoría' }
        }
      }
    });
  }
  cerrarSesion() {
    localStorage.removeItem('token'); // Limpias sesión
    this.router.navigate(['/login']); // Rediriges al login
  }



}