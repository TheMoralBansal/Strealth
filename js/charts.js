/**
 * Strealth - Social Wellness App
 * Health Analytics & 7-Day Trend Charts Engine (Chart.js)
 * HEXWARTZ 2026, Healthcare Track
 */

class StealthChartsManager {
  constructor() {
    this.charts = {};
  }

  formatDateLabel(dateStr) {
    const d = new Date(dateStr);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return `${days[d.getDay()]} ${d.getDate()}`;
  }

  renderAllCharts() {
    const last7 = window.stealthStore.getLast7DaysCheckins();
    const labels = last7.map(d => this.formatDateLabel(d.date));

    this.renderMoodChart(labels, last7);
    this.renderSleepChart(labels, last7);
    this.renderWaterChart(labels, last7);
    this.renderActivityChart(labels, last7);
  }

  destroyChart(id) {
    if (this.charts[id]) {
      this.charts[id].destroy();
      delete this.charts[id];
    }
  }

  // 1. Mood Trend (Line Chart)
  renderMoodChart(labels, data) {
    const ctx = document.getElementById('chartMood');
    if (!ctx) return;
    this.destroyChart('mood');

    const moodValues = data.map(d => (d.completed && d.mood > 0 ? d.mood : null));

    this.charts['mood'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Mood (1-5)',
          data: moodValues,
          borderColor: '#7a1f3d',
          backgroundColor: 'rgba(122, 31, 61, 0.1)',
          borderWidth: 3,
          tension: 0.35,
          pointBackgroundColor: '#e8b030',
          pointBorderColor: '#7a1f3d',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
          fill: true,
          spanGaps: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => {
                const val = context.raw;
                const emojiMap = { 1: '😞 Low', 2: '🙁 Meh', 3: '😐 Okay', 4: '🙂 Good', 5: '😄 Great' };
                return val ? `Mood: ${emojiMap[val] || val}` : 'Not logged';
              }
            }
          }
        },
        scales: {
          y: {
            min: 1,
            max: 5,
            ticks: {
              stepSize: 1,
              callback: (val) => {
                const map = { 1: 'Low', 3: 'Okay', 5: 'Great' };
                return map[val] || '';
              },
              font: { family: "'Inter', sans-serif", size: 11 }
            },
            grid: { color: 'rgba(0,0,0,0.05)' }
          },
          x: {
            grid: { display: false },
            ticks: { font: { family: "'Inter', sans-serif", size: 11 } }
          }
        }
      }
    });
  }

  // 2. Sleep Hours (Bar Chart)
  renderSleepChart(labels, data) {
    const ctx = document.getElementById('chartSleep');
    if (!ctx) return;
    this.destroyChart('sleep');

    const sleepValues = data.map(d => (d.completed ? d.sleepHours : 0));
    const backgroundColors = sleepValues.map(v => v >= 7 ? '#7a1f3d' : 'rgba(122, 31, 61, 0.45)');

    this.charts['sleep'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Hours Slept',
          data: sleepValues,
          backgroundColor: backgroundColors,
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => `${context.raw} hours ${context.raw >= 7 ? '✨ (Rest target met)' : ''}`
            }
          }
        },
        scales: {
          y: {
            min: 0,
            max: 10,
            ticks: {
              stepSize: 2,
              callback: (val) => `${val}h`,
              font: { family: "'Inter', sans-serif", size: 11 }
            },
            grid: { color: 'rgba(0,0,0,0.05)' }
          },
          x: {
            grid: { display: false },
            ticks: { font: { family: "'Inter', sans-serif", size: 11 } }
          }
        }
      }
    });
  }

  // 3. Hydration Glasses (Bar Chart)
  renderWaterChart(labels, data) {
    const ctx = document.getElementById('chartWater');
    if (!ctx) return;
    this.destroyChart('water');

    const waterValues = data.map(d => (d.completed ? d.waterGlasses : 0));
    const backgroundColors = waterValues.map(v => v >= 8 ? '#e8b030' : 'rgba(232, 176, 48, 0.45)');

    this.charts['water'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Glasses of Water',
          data: waterValues,
          backgroundColor: backgroundColors,
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => `${context.raw} glasses (Target: 8)`
            }
          }
        },
        scales: {
          y: {
            min: 0,
            max: 10,
            ticks: {
              stepSize: 2,
              font: { family: "'Inter', sans-serif", size: 11 }
            },
            grid: { color: 'rgba(0,0,0,0.05)' }
          },
          x: {
            grid: { display: false },
            ticks: { font: { family: "'Inter', sans-serif", size: 11 } }
          }
        }
      }
    });
  }

  // 4. Activity Minutes (Bar Chart)
  renderActivityChart(labels, data) {
    const ctx = document.getElementById('chartActivity');
    if (!ctx) return;
    this.destroyChart('activity');

    const actValues = data.map(d => (d.completed ? d.activityMinutes : 0));
    const backgroundColors = actValues.map(v => v >= 20 ? '#d9778a' : 'rgba(217, 119, 138, 0.4)');

    this.charts['activity'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Minutes Active',
          data: actValues,
          backgroundColor: backgroundColors,
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => `${context.raw} mins (Goal: 20m)`
            }
          }
        },
        scales: {
          y: {
            min: 0,
            suggestedMax: 45,
            ticks: {
              stepSize: 15,
              callback: (val) => `${val}m`,
              font: { family: "'Inter', sans-serif", size: 11 }
            },
            grid: { color: 'rgba(0,0,0,0.05)' }
          },
          x: {
            grid: { display: false },
            ticks: { font: { family: "'Inter', sans-serif", size: 11 } }
          }
        }
      }
    });
  }
}

window.stealthChartsManager = new StealthChartsManager();
