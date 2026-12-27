import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Brasil DDD — Explorador de códigos de área do Brasil',
    loadComponent: () => import('./pages/ddd-page/ddd-page').then((m) => m.DddPageComponent),
  },
  { path: '**', redirectTo: '' },
];
