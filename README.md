# Catálogo Automotivo 🚘

Catálogo de marcas e modelos de veículos construído com **Angular 22** e dados reais da API pública [NHTSA vPIC](https://vpic.nhtsa.dot.gov/api/). Explore marcas por tipo de veículo, veja os modelos de cada fabricante, compare marcas lado a lado e monte sua garagem favorita.

![Captura de tela do Catálogo Automotivo](docs/screenshot.png)

## Funcionalidades

- 🚗 Marcas por tipo de veículo: carros, caminhões e picapes, SUVs/vans (MPV) e motos
- 🔎 Busca de marcas (sem diferenciar acentos ou maiúsculas) e filtro por letra inicial
- ⭐ Atalhos para marcas populares (Toyota, Honda, Ford, Chevrolet, Volkswagen, BMW, Fiat, Hyundai)
- 🏭 Detalhamento por fabricante: modelos em ordem alfabética, filtro de modelos e tipos de veículo produzidos
- ⚖ Comparador de até 3 marcas com quantidade de modelos, gráfico de barras, amostra de modelos e nomes em comum
- 🏠 Garagem favorita com marcas e modelos salvos no `localStorage`
- ⏳ Estados de carregamento, erro com "Tentar novamente" e estados vazios
- 📱 Layout responsivo e acessível

## APIs utilizadas

- `GET https://vpic.nhtsa.dot.gov/api/vehicles/GetMakesForVehicleType/car?format=json` — marcas por tipo de veículo
- `GET https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMake/{make}?format=json` — modelos de uma marca
- `GET https://vpic.nhtsa.dot.gov/api/vehicles/GetVehicleTypesForMake/{make}?format=json` — tipos de veículo de uma marca

Nenhuma chave de API é necessária.

## Stack tecnológica

- **Angular 22.3.4** (componentes standalone, Signals, `computed`, `@if`/`@for`, `inject()`, rota com lazy loading)
- **TypeScript** em modo estrito, **SCSS** e **Reactive Forms**
- **HttpClient** (`provideHttpClient()`)
- **ESLint** (`angular-eslint`)
- **Vitest + jsdom** com HTTP mockado via `provideHttpClientTesting()`
- **GitHub Actions** com Node 22 (lint, testes e build)

## Estrutura de pastas

```
src/app/
├── models/                  # Tipos de marca, modelo, respostas da vPIC e garagem
├── pages/vehicles-page/     # Página principal (marcas, modelos, comparador, garagem)
├── services/                # VehiclesService (vPIC) e GarageService (localStorage)
├── testing/                 # Fixtures usadas nos testes
└── utils/                   # Filtros, letras, ordenação e resumo da comparação
```

## Como executar

```bash
npm install
npm start        # http://localhost:4200
npm run lint     # ESLint
npm test         # Vitest (execução única)
npm run build    # build de produção em dist/
```

## Integração contínua

O workflow `.github/workflows/ci.yml` roda em pushes e pull requests para `main`: `npm ci`, `npm run lint`, `npm test` e `npm run build` com Node 22.
