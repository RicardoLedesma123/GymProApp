import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './login/login.component';
import { SociosComponent } from './socios/socios.component';
import { PagosComponent } from './pagos/pagos.component';
import { EstadisticasComponent } from './estadisticas/estadisticas.component';
import { PersonalComponent } from './personal/personal.component';
import { InventarioComponent } from './inventario/inventario.component';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' }, // redirige al login por defecto
  { path: 'login', component: LoginComponent },
  { path: 'home', component: HomeComponent, canActivate: [authGuard] }, // protegido
  { path: 'socios', component: SociosComponent, canActivate: [authGuard] },
  { path: 'pagos', component: PagosComponent, canActivate: [authGuard] },
  { path: 'estadisticas', component: EstadisticasComponent, canActivate: [authGuard] },
  { path: 'personal', component: PersonalComponent, canActivate: [authGuard] },
  { path: 'inventario', component: InventarioComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '/login' } // ruta comodín para cualquier URL inválida
];