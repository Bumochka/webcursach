import { Routes } from '@angular/router';
import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { MainLayout } from './layouts/main-layout/main-layout';
import { Login } from './page/auth/login/login';
import { Register } from './page/auth/register/register';
import { Catalog } from './page/catalog/catalog';
import { Error } from './page/error/error';
import { GameDetail } from './page/game-detail/game-detail';
import { Home } from './page/home/home';
import { Manage } from './page/manage/manage';
import { adminGuard } from './shared/services/admin.guard';
import { authGuard } from './shared/services/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: AuthLayout,
    children: [{ path: '', component: Login }],
  },
  {
    path: 'register',
    component: AuthLayout,
    children: [{ path: '', component: Register }],
  },
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      { path: '', component: Home },
      { path: 'catalog', component: Catalog },
      { path: 'game/:id', component: GameDetail },
      { path: 'manage', component: Manage, canActivate: [adminGuard] },
    ],
  },
  { path: '**', component: Error },
];
