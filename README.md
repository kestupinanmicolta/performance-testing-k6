# Performance Testing con k6

Suite completa de testing de rendimiento con k6 contra APIs públicas. Incluye load test, stress test, spike test y soak test.

## Características

- **Load Test**: Prueba de carga con usuarios crecientes
- **Stress Test**: Prueba de estrés con altas cargas
- **Spike Test**: Prueba de picos de tráfico
- **Soak Test**: Prueba de resistencia a largo plazo
- **Workflow Test**: Prueba de flujos completos
- **Métricas**: Custom metrics y thresholds

## Requisitos

- k6 instalado (`brew install k6` o `choco install k6`)

## Instalación

```bash
# Windows (Chocolatey)
choco install k6

# macOS (Homebrew)
brew install k6
```

## Ejecución

```bash
# Load Test
k6 run scripts/load-test.js

# Stress Test
k6 run scripts/stress-test.js

# Spike Test
k6 run scripts/spike-test.js

# Soak Test
k6 run scripts/soak-test.js

# Workflow Test
k6 run scripts/workflow-test.js

# Con HTML output
k6 run --out json=utils/results.json scripts/load-test.js
```

## Estructura

```
performance-testing-k6/
├── scripts/
│   ├── load-test.js
│   ├── stress-test.js
│   ├── spike-test.js
│   ├── soak-test.js
│   └── workflow-test.js
├── utils/
│   └── results.json (generated)
└── README.md
```

## Métricas monitoreadas

| Métrica | Threshold |
|---------|-----------|
| http_req_duration (p95) | < 500ms |
| http_req_failed | < 1% |
| errors | < 1% |

## Escenarios

| Test | Usuarios | Duración | Objetivo |
|------|----------|----------|----------|
| Load | 0-20 | 2m | Capacidad normal |
| Stress | 0-200 | 7m | Límites del sistema |
| Spike | 10-500 | 1m15s | Comportamiento ante picos |
| Soak | 50 | 40m | Estabilidad a largo plazo |

<!-- lastupdate: 2026-08-18 21:18 -->
