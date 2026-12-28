import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <header class="site-header">
      <div class="site-header__inner">
        <div class="brand">
          <span class="brand__logo" aria-hidden="true">🚘</span>
          <span>
            <strong>Catálogo Automotivo</strong>
            <small>Marcas e modelos de veículos · NHTSA vPIC</small>
          </span>
        </div>
        <a class="site-header__link" href="https://vpic.nhtsa.dot.gov/api/" target="_blank" rel="noopener">NHTSA vPIC ↗</a>
      </div>
    </header>
    <router-outlet />
    <footer class="site-footer">
      <p>
        Dados de veículos fornecidos pela
        <a href="https://vpic.nhtsa.dot.gov/api/" target="_blank" rel="noopener">NHTSA vPIC</a>.
        Projeto de portfólio.
      </p>
    </footer>
  `,
  styles: `
    .site-header {
      background: linear-gradient(115deg, #1c1917, #c2410c 55%, #fb923c);
      color: #fff;
    }
    .site-header__inner {
      max-width: 1240px;
      margin: 0 auto;
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand__logo {
      display: grid;
      place-items: center;
      width: 46px;
      height: 46px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.16);
      font-size: 1.6rem;
    }
    .brand strong {
      display: block;
      font-family: 'Sora', sans-serif;
      font-size: 1.4rem;
      line-height: 1.1;
    }
    .brand small {
      opacity: 0.9;
      font-size: 0.82rem;
    }
    .site-header__link {
      color: #fff;
      font-weight: 600;
      text-decoration: none;
      border: 1px solid rgba(255, 255, 255, 0.5);
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 0.85rem;
    }
    .site-footer {
      text-align: center;
      color: var(--muted);
      font-size: 0.88rem;
      padding: 20px;
      border-top: 1px solid var(--border);
      margin-top: 30px;
    }
  `,
})
export class App {}
