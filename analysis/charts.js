/* UDC award charts: aggregate the repository JSON as the single source of truth. */
(function () {
  'use strict';
  var rendered = false;
  var chartInstances = [];
  var palette = ['#2e5e3f', '#b98a1c', '#6f8fbd', '#b86b55', '#78966c', '#8a789e', '#c28d62', '#6b8f91', '#a2a27a', '#a47c83'];

  function countBy(rows, key) {
    var out = {};
    rows.forEach(function (row) {
      var value = (row[key] || '').trim();
      if (value) out[value] = (out[value] || 0) + 1;
    });
    return Object.keys(out).map(function (label) {
      return { label: label, count: out[label] };
    }).sort(function (a, b) { return b.count - a.count || a.label.localeCompare(b.label, 'ja'); });
  }

  function tier(award) {
    if (/金賞|最優秀賞/.test(award)) return '金賞級';
    if (/銀賞|優秀賞/.test(award)) return '銀賞級';
    if (/銅賞|奨励賞/.test(award)) return '銅賞級';
    return '特別賞・その他';
  }

  function draw(canvasId, config) {
    var canvas = document.getElementById(canvasId);
    if (!canvas || !window.Chart) return;
    chartInstances.push(new Chart(canvas, config));
  }

  function render(rows) {
    var years = Array.from(new Set(rows.map(function (r) { return Number(r.year); }).filter(Boolean))).sort();
    var yearly = years.map(function (year) {
      return rows.filter(function (r) { return Number(r.year) === year; }).length;
    });
    var tiers = ['金賞級', '銀賞級', '銅賞級', '特別賞・その他'];
    var tierColors = ['#b98a1c', '#8b9baf', '#b86b55', '#78966c'];
    var themeRows = countBy(rows, 'theme');
    var typeRows = countBy(rows, 'type');
    var themeCount = rows.filter(function (r) { return (r.theme || '').trim(); }).length;
    var typeCount = rows.filter(function (r) { return (r.type || '').trim(); }).length;

    document.getElementById('chart-total').textContent = rows.length + '件';
    document.getElementById('chart-years').textContent = years.length + '年';
    document.getElementById('chart-theme-n').textContent = themeCount + '件';
    document.getElementById('chart-type-n').textContent = typeCount + '件';

    draw('chart-years-count', {
      type: 'bar',
      data: { labels: years, datasets: [{ label: '受賞データ件数', data: yearly, backgroundColor: '#2e5e3f', borderRadius: 5 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
    });

    draw('chart-award-tiers', {
      type: 'bar',
      data: { labels: years, datasets: tiers.map(function (name, i) {
        return { label: name, data: years.map(function (year) {
          return rows.filter(function (r) { return Number(r.year) === year && tier(r.award || '') === name; }).length;
        }), backgroundColor: tierColors[i], borderRadius: 3 };
      }) },
      options: { responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } } } }
    });

    draw('chart-themes', {
      type: 'bar',
      data: { labels: themeRows.map(function (r) { return r.label; }), datasets: [{ label: '件数', data: themeRows.map(function (r) { return r.count; }), backgroundColor: themeRows.map(function (_, i) { return palette[i % palette.length]; }), borderRadius: 4 }] },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, ticks: { precision: 0 } } } }
    });

    draw('chart-types', {
      type: 'doughnut',
      data: { labels: typeRows.map(function (r) { return r.label; }), datasets: [{ data: typeRows.map(function (r) { return r.count; }), backgroundColor: palette, borderColor: '#fffdf6', borderWidth: 3 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    });
    document.getElementById('chart-status').textContent = 'JSONを読み込み、' + rows.length + '件を集計しました。';
  }

  window.renderUdcCharts = function () {
    if (rendered) return;
    rendered = true;
    var status = document.getElementById('chart-status');
    fetch('data/udc_awards.json')
      .then(function (response) { if (!response.ok) throw new Error('HTTP ' + response.status); return response.json(); })
      .then(render)
      .catch(function (error) {
        rendered = false;
        status.textContent = 'データを読み込めませんでした。data/udc_awards.json と Pages の公開設定を確認してください（' + error.message + '）。';
      });
  };

  var button = document.getElementById('tab-btn-charts');
  if (button) button.addEventListener('click', function () { window.renderUdcCharts(); });
  if (location.hash === '#charts') window.renderUdcCharts();
})();
