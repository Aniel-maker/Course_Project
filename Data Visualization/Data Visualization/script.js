function generateData(rows, cols) {
  const data = [];
  for (let i = 0; i < rows; i++) {
    const row = [];
    for (let j = 0; j < cols; j++) {
      row.push(Math.random()); // value between 0 and 1
    }
    data.push(row);
  }
  return data;
}

function getColor(value) {
  if (value < 0.33) return 'green';
  if (value < 0.66) return 'yellow';
  return 'red';
}

function drawHeatMap(canvasId, data) {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext('2d');
  const rows = data.length;
  const cols = data[0].length;
  const cellWidth = canvas.width / cols;
  const cellHeight = canvas.height / rows;

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      ctx.fillStyle = getColor(data[i][j]);
      ctx.fillRect(j * cellWidth, i * cellHeight, cellWidth, cellHeight);
    }
  }
}

const rows = 10;
const cols = 10;

const tempData = generateData(rows, cols);
const humidityData = generateData(rows, cols);
const co2Data = generateData(rows, cols);
const pmData = generateData(rows, cols);

drawHeatMap('tempCanvas', tempData);
drawHeatMap('humidityCanvas', humidityData);
drawHeatMap('co2Canvas', co2Data);
drawHeatMap('pmCanvas', pmData);