/* Hearth & Ledger: charts.
   One job: draw the two charts with plain canvas code, no library.
   drawMonthlyBars draws grouped income vs spending bars for six months;
   drawSpendingDonut draws a category donut with a total in the middle. */

(function (global) {
  'use strict';

  var INK = '#22312a';
  var MUTED = '#6b7a72';
  var GRID = '#e3ddd0';
  var INCOME_COLOR = '#1d4a38';
  var SPENT_COLOR = '#c65d3b';

  function setupCanvas(canvas, cssWidth, cssHeight) {
    var ratio = global.devicePixelRatio || 1;
    canvas.width = Math.round(cssWidth * ratio);
    canvas.height = Math.round(cssHeight * ratio);
    canvas.style.width = cssWidth + 'px';
    canvas.style.height = cssHeight + 'px';
    var ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return ctx;
  }

  function moneyShort(value) {
    if (value >= 1000) return '$' + (value / 1000).toFixed(1) + 'k';
    return '$' + Math.round(value);
  }

  function drawMonthlyBars(canvas, months) {
    var width = canvas.clientWidth || 640;
    var height = canvas.clientHeight || 300;
    if (width < 200) width = 640;
    if (height < 160) height = 300;
    var ctx = setupCanvas(canvas, width, height);

    var padLeft = 52;
    var padRight = 12;
    var padTop = 26;
    var padBottom = 30;
    var plotW = width - padLeft - padRight;
    var plotH = height - padTop - padBottom;

    var maxValue = 0;
    months.forEach(function (m) {
      maxValue = Math.max(maxValue, m.income, m.spent);
    });
    maxValue = Math.ceil(maxValue / 1000) * 1000;

    ctx.clearRect(0, 0, width, height);
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.textBaseline = 'middle';

    /* Horizontal gridlines with dollar labels. */
    var steps = 4;
    for (var g = 0; g <= steps; g++) {
      var value = (maxValue / steps) * g;
      var y = padTop + plotH - (value / maxValue) * plotH;
      ctx.strokeStyle = GRID;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();
      ctx.fillStyle = MUTED;
      ctx.textAlign = 'right';
      ctx.fillText(moneyShort(value), padLeft - 8, y);
    }

    /* Grouped bars: income in deep green, spending in terracotta. */
    var groupW = plotW / months.length;
    var barW = Math.min(30, groupW * 0.28);
    months.forEach(function (m, i) {
      var center = padLeft + groupW * i + groupW / 2;
      var incomeH = (m.income / maxValue) * plotH;
      var spentH = (m.spent / maxValue) * plotH;
      var base = padTop + plotH;

      ctx.fillStyle = INCOME_COLOR;
      ctx.beginPath();
      ctx.roundRect(center - barW - 3, base - incomeH, barW, incomeH, [4, 4, 0, 0]);
      ctx.fill();

      ctx.fillStyle = SPENT_COLOR;
      ctx.beginPath();
      ctx.roundRect(center + 3, base - spentH, barW, spentH, [4, 4, 0, 0]);
      ctx.fill();

      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.fillText(m.label, center, height - 12);

      if (i === months.length - 1) {
        ctx.fillStyle = INCOME_COLOR;
        ctx.textAlign = 'right';
        ctx.fillText('$' + m.income.toLocaleString('en-US'), center - barW - 6, base - incomeH - 10);
        ctx.fillStyle = SPENT_COLOR;
        ctx.textAlign = 'left';
        ctx.fillText('$' + m.spent.toLocaleString('en-US'), center + 3, base - spentH - 10);
      }
    });

    /* Legend, drawn under the title space at the top. */
    ctx.textAlign = 'left';
    ctx.fillStyle = INCOME_COLOR;
    ctx.fillRect(padLeft, 6, 12, 12);
    ctx.fillStyle = INK;
    ctx.fillText('Income', padLeft + 18, 12);
    ctx.fillStyle = SPENT_COLOR;
    ctx.fillRect(padLeft + 82, 6, 12, 12);
    ctx.fillStyle = INK;
    ctx.fillText('Spending', padLeft + 100, 12);
  }

  function drawSpendingDonut(canvas, slices, total) {
    var size = canvas.clientWidth || 260;
    if (size < 160) size = 260;
    var ctx = setupCanvas(canvas, size, size);
    ctx.clearRect(0, 0, size, size);

    var cx = size / 2;
    var cy = size / 2;
    var outer = size / 2 - 8;
    var inner = outer * 0.62;
    var start = -Math.PI / 2;

    slices.forEach(function (s) {
      if (s.value <= 0) return;
      var sweep = (s.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outer, start, start + sweep);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      start += sweep;
    });

    /* Punch the hole and label the middle. */
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 22px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('$' + total.toLocaleString('en-US'), cx, cy - 12);
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = MUTED;
    ctx.fillText('spent this month', cx, cy + 12);
  }

  global.HearthCharts = {
    drawMonthlyBars: drawMonthlyBars,
    drawSpendingDonut: drawSpendingDonut
  };
})(typeof window !== 'undefined' ? window : globalThis);
