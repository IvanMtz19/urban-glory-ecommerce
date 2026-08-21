/* =========================================================
   URBAN GLORY — Chart Utilities (Chart.js wrappers)
   ========================================================= */

const Charts = (() => {

  // Track active chart instances so we can destroy them on navigation
  let instances = {};

  const GOLD   = '#C9A84C';
  const GOLD_L = '#E8C97A';
  const SUCCESS= '#22C55E';
  const INFO   = '#3B82F6';
  const PURPLE = '#A855F7';
  const WARN   = '#F59E0B';
  const DANGER = '#EF4444';
  const ORANGE = '#FB923C';

  Chart.defaults.color = '#606068';
  Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
  Chart.defaults.font.size   = 11;

  const baseGridOptions = {
    color: 'rgba(255,255,255,0.04)',
    drawBorder: false,
  };

  const baseLegend = {
    position: 'bottom',
    labels: {
      padding: 16,
      boxWidth: 10,
      boxHeight: 10,
      borderRadius: 5,
      usePointStyle: true,
    }
  };

  function destroy(id) {
    if (instances[id]) {
      instances[id].destroy();
      delete instances[id];
    }
  }

  function destroyAll() {
    Object.keys(instances).forEach(id => destroy(id));
  }

  // === Weekly Revenue Line Area Chart ===
  function weeklyRevenue(canvasId, data) {
    destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const makeGrad = (color, ctx2d) => {
      const g = ctx2d.createLinearGradient(0, 0, 0, 220);
      g.addColorStop(0, color.replace(')', ', 0.25)').replace('rgb','rgba'));
      g.addColorStop(1, color.replace(')', ', 0)').replace('rgb','rgba'));
      return g;
    };

    const ctx2d = ctx.getContext('2d');
    const gradGold   = ctx2d.createLinearGradient(0, 0, 0, 220);
    gradGold.addColorStop(0, 'rgba(201,168,76,0.3)');
    gradGold.addColorStop(1, 'rgba(201,168,76,0)');

    const gradGreen  = ctx2d.createLinearGradient(0, 0, 0, 220);
    gradGreen.addColorStop(0, 'rgba(34,197,94,0.2)');
    gradGreen.addColorStop(1, 'rgba(34,197,94,0)');

    const gradPurple = ctx2d.createLinearGradient(0, 0, 0, 220);
    gradPurple.addColorStop(0, 'rgba(168,85,247,0.2)');
    gradPurple.addColorStop(1, 'rgba(168,85,247,0)');

    instances[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.labels,
        datasets: [
          {
            label: 'Carmen',
            data: data.carmen,
            borderColor: GOLD,
            backgroundColor: gradGold,
            borderWidth: 2,
            tension: 0.45,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointHoverBackgroundColor: GOLD,
            fill: true,
          },
          {
            label: 'Campeche',
            data: data.campeche,
            borderColor: SUCCESS,
            backgroundColor: gradGreen,
            borderWidth: 2,
            tension: 0.45,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointHoverBackgroundColor: SUCCESS,
            fill: true,
          },
          {
            label: 'Mérida',
            data: data.merida,
            borderColor: PURPLE,
            backgroundColor: gradPurple,
            borderWidth: 2,
            tension: 0.45,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointHoverBackgroundColor: PURPLE,
            fill: true,
          },
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: baseLegend,
          tooltip: {
            backgroundColor: '#18181C',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            titleColor: '#F0F0F2',
            bodyColor: '#A0A0A8',
            padding: 12,
            callbacks: {
              label: ctx => ` ${ctx.dataset.label}: ${DB.formatCurrency(ctx.parsed.y)}`,
            }
          }
        },
        scales: {
          x: { grid: baseGridOptions, ticks: { color: '#606068' } },
          y: {
            grid: baseGridOptions,
            ticks: {
              color: '#606068',
              callback: v => '$ ' + (v / 1000).toFixed(0) + 'k',
            }
          }
        }
      }
    });
  }

  // === Brand Sales Donut ===
  function brandSales(canvasId, data) {
    destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const colors = [GOLD, PURPLE, INFO, SUCCESS, WARN, DANGER, ORANGE];

    instances[canvasId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: data.labels,
        datasets: [{
          data: data.values,
          backgroundColor: colors.map(c => c + '22'),
          borderColor: colors,
          borderWidth: 2,
          hoverBorderWidth: 3,
          hoverOffset: 6,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { ...baseLegend, position: 'bottom' },
          tooltip: {
            backgroundColor: '#18181C',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            callbacks: {
              label: ctx => ` ${ctx.label}: ${DB.formatCurrency(ctx.parsed)}`,
            }
          }
        }
      }
    });
  }

  // === Monthly Revenue Bar ===
  function monthlyRevenue(canvasId, data) {
    destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const ctx2d = ctx.getContext('2d');
    const grad = ctx2d.createLinearGradient(0, 0, 0, 200);
    grad.addColorStop(0, 'rgba(201,168,76,0.8)');
    grad.addColorStop(1, 'rgba(201,168,76,0.2)');

    instances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.labels,
        datasets: [{
          label: 'Ingresos',
          data: data.revenue,
          backgroundColor: grad,
          borderColor: GOLD,
          borderWidth: 1,
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#18181C',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            callbacks: { label: ctx => ` ${DB.formatCurrency(ctx.parsed.y)}` }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#606068' } },
          y: {
            grid: baseGridOptions,
            ticks: {
              color: '#606068',
              callback: v => '$ ' + (v / 1000).toFixed(0) + 'k',
            }
          }
        }
      }
    });
  }

  // === Location Performance Horizontal Bar ===
  function locationPerf(canvasId, data) {
    destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    instances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.labels,
        datasets: [
          {
            label: 'Ingresos',
            data: data.revenue,
            backgroundColor: [
              'rgba(59,130,246,0.6)',
              'rgba(34,197,94,0.6)',
              'rgba(168,85,247,0.6)',
            ],
            borderColor: [INFO, SUCCESS, PURPLE],
            borderWidth: 2,
            borderRadius: 6,
            borderSkipped: false,
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#18181C',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            callbacks: { label: ctx => ` ${DB.formatCurrency(ctx.parsed.x)}` }
          }
        },
        scales: {
          x: {
            grid: baseGridOptions,
            ticks: {
              color: '#606068',
              callback: v => '$ ' + (v / 1000).toFixed(0) + 'k',
            }
          },
          y: { grid: { display: false }, ticks: { color: '#A0A0A8', font: { weight: '600' } } },
        }
      }
    });
  }

  // === Analytics — Brand Bar ===
  function analyticsBrands(canvasId, data) {
    destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const colors = [GOLD, PURPLE, INFO, SUCCESS, WARN, DANGER, ORANGE];

    instances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.labels,
        datasets: [{
          label: 'Ventas (MXN)',
          data: data.values,
          backgroundColor: colors.map(c => c + '33'),
          borderColor: colors,
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#18181C',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            callbacks: { label: ctx => ` ${DB.formatCurrency(ctx.parsed.y)}` }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#A0A0A8' } },
          y: {
            grid: baseGridOptions,
            ticks: {
              color: '#606068',
              callback: v => '$ ' + (v / 1000).toFixed(0) + 'k',
            }
          }
        }
      }
    });
  }

  // === Monthly Trend Line ===
  function monthlyTrend(canvasId, data) {
    destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const ctx2d = ctx.getContext('2d');
    const grad = ctx2d.createLinearGradient(0, 0, 0, 200);
    grad.addColorStop(0, 'rgba(59,130,246,0.3)');
    grad.addColorStop(1, 'rgba(59,130,246,0)');

    instances[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.labels,
        datasets: [{
          label: 'Pedidos',
          data: data.orders,
          borderColor: INFO,
          backgroundColor: grad,
          borderWidth: 2,
          tension: 0.45,
          pointRadius: 3,
          pointBackgroundColor: INFO,
          fill: true,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#18181C',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#606068' } },
          y: { grid: baseGridOptions, ticks: { color: '#606068' } }
        }
      }
    });
  }

  return {
    destroyAll,
    weeklyRevenue,
    brandSales,
    monthlyRevenue,
    locationPerf,
    analyticsBrands,
    monthlyTrend,
  };

})();

window.Charts = Charts;
