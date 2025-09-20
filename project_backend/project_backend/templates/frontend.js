const ctx = document.getElementById('airChart').getContext('2d');
const airChart = new Chart(ctx, {
  type: 'line',
  data: {
    labels: [],
    datasets: [{
      label: 'Air Pollutants (ppm)',
      data: [],
      borderColor: '#0077b6',
      backgroundColor: 'rgba(0,119,182,0.2)',
      fill: true,
      tension: 0.4
    }]
  },
  options: {
    scales: { y: { beginAtZero: true } }
  }
});

function setCardColor(value, cardId, thresholds) {
  const card = document.getElementById(cardId);
  card.classList.remove("green", "yellow", "red");

  if (value < thresholds.green) {
    card.classList.add("green");
  } else if (value < thresholds.red) {
    card.classList.add("yellow");
  } else {
    card.classList.add("red");
  }
}

async function updateDashboard() {
  try {
    const res = await fetch('/api/sensor-data');
    const data = await res.json(); // could be an array or single object

    let latest;

    if (Array.isArray(data)) {
      if (data.length === 0) {
        console.warn('No sensor data');
        return;
      }
      latest = data[data.length - 1];
    } else if (typeof data === 'object' && data !== null) {
      latest = data;
    } else {
      console.warn('Invalid data format:', data);
      return;
    }

    const mq135 = latest.mq135 ?? '--';
    const temperature = latest.temperature ?? '--';
    const humidity = latest.humidity ?? '--';

    document.getElementById('mq135').textContent = mq135 + ' ppm';
    document.getElementById('temp').textContent = temperature + ' °C';
    document.getElementById('hum').textContent = humidity + ' %';

    // Update chart
    if (Array.isArray(data)) {
      airChart.data.labels = data.map(entry => new Date(entry.timestamp).toLocaleTimeString());
      airChart.data.datasets[0].data = data.map(entry => entry.mq135 ?? 0);
    } else {
      airChart.data.labels.push(new Date(latest.timestamp).toLocaleTimeString());
      airChart.data.datasets[0].data.push(latest.mq135 ?? 0);
      // Keep only latest 50 points for clarity
      if (airChart.data.labels.length > 50) {
        airChart.data.labels.shift();
        airChart.data.datasets[0].data.shift();
      }
    }

    airChart.update();

    // Card color coding
    if (typeof mq135 === 'number') setCardColor(mq135, "card-mq135", { green: 300, red: 1000 });
    if (typeof temperature === 'number') setCardColor(temperature, "card-temp", { green: 25, red: 30 });
    if (typeof humidity === 'number') setCardColor(humidity, "card-hum", { green: 50, red: 75 });

  } catch (err) {
    console.error('Failed to fetch sensor data:', err);
  }
}

updateDashboard();
setInterval(updateDashboard, 5000);
