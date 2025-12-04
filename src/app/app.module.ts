import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Socio } from './socios/socios.component';
import { Pago } from './pagos/pagos.component';
import { BajasPorMes, PagosPorMes, SociosActivos, AltasPorMes, GananciaProductos, EstadisticasComponent, IngresosVisitas } from './estadisticas/estadisticas.component';
import { HorarioPersonal } from './personal/personal.component';
import { Producto, MovimientoInventario } from './inventario/inventario.component';


@Injectable({
  providedIn: 'root'
})
export class AppService {
  private baseUrl = 'https://localhost:7140/api';

  constructor(private http: HttpClient) { }

  getSocios(): Observable<Socio[]> {
    return this.http.get<Socio[]>(`${this.baseUrl}/socios`);
  }

  getSocio(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/socios/${id}`);
  }

  getTodosLosSocios(): Observable<Socio[]> {
    return this.http.get<Socio[]>(`${this.baseUrl}/socios/todos`);
  }

  buscarSocios(query: string): Observable<Socio[]> {
    return this.http.get<Socio[]>(`${this.baseUrl}/socios/buscar?query=${query}`);
  }

  addSocio(socio: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/socios`, socio);
  }

  deleteSocio(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/socios/${id}`);
  }

  crearSocio(formData: FormData): Observable<Socio> {
    return this.http.post<Socio>(`${this.baseUrl}/socios`, formData);
  }

  updateSocio(id: number, socio: Partial<Socio>): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/socios/${id}`, socio);
  }

  getPagosPorSocio(socioID: number): Observable<Pago[]> {
    return this.http.get<Pago[]>(`${this.baseUrl}/pagos/${socioID}`);
  }

  registrarPago(socioID: number, pago: Pago): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/pagos/${socioID}`, pago);
  }

  updatePago(pagoID: number, pago: Partial<Pago>): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/pagos/${pagoID}`, pago);
  }

  deletePago(pagoID: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/pagos/${pagoID}`);
  }

  getBajasPorMes(): Observable<BajasPorMes[]> {
    return this.http.get<BajasPorMes[]>(`${this.baseUrl}/estadisticas/bajas-por-mes`);
  }

  getPagosPorMes(): Observable<PagosPorMes[]> {
    return this.http.get<PagosPorMes[]>(`${this.baseUrl}/estadisticas/pagos-por-mes`);
  }

  getSociosActivos(): Observable<SociosActivos[]> {
    return this.http.get<SociosActivos[]>(`${this.baseUrl}/estadisticas/socios-activos`);
  }

  getAltasPorMes(): Observable<AltasPorMes[]> {
    return this.http.get<AltasPorMes[]>(`${this.baseUrl}/estadisticas/altas-por-mes`);
  }

  getGananciaProductos(): Observable<GananciaProductos[]> {
  return this.http.get<GananciaProductos[]>(`${this.baseUrl}/estadisticas/ganancia-productos`);
}


getIngresosVisitas(): Observable<IngresosVisitas[]> {
  return this.http.get<IngresosVisitas[]>(`${this.baseUrl}/estadisticas/ingresos-visitas`);
}


  getHorarios(): Observable<HorarioPersonal[]> {
    return this.http.get<HorarioPersonal[]>(`${this.baseUrl}/HorarioPersonal/horarios`);
  }

  crearHorario(horario: HorarioPersonal): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/HorarioPersonal/horarios`, horario);
  }

  getProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.baseUrl}/productos`);
  }

  crearProducto(producto: Producto): Observable<Producto> {
    return this.http.post<Producto>(`${this.baseUrl}/productos`, producto);
  }

  registrarMovimiento(movimiento: MovimientoInventario): Observable<MovimientoInventario> {
    return this.http.post<MovimientoInventario>(`${this.baseUrl}/movimientos`, movimiento);
  }

  registrarVisita(visita: any) {
    return this.http.post('https://localhost:7140/api/pagos/visitas', visita);
  }
  getVisitas() {
    return this.http.get('/api/pagos/visitas');
  }

}


