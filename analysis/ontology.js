/* UDC awards ontology viewer: renders the vocabulary model without modifying source records. */
(function () {
  'use strict';
  var started = false;
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function render(data) {
    var root = document.getElementById('ontology-content');
    if (!root) return;
    root.textContent = '';
    var intro = el('div', 'ontology-summary');
    intro.appendChild(el('strong', '', data.ontology.label + ' v' + data.ontology.version));
    intro.appendChild(el('p', '', data.ontology.scope));
    intro.appendChild(el('p', 'note', '対象データ：' + data.ontology.source_record_count + '件（2015–2025）／ 状態：' + data.ontology.status));
    root.appendChild(intro);

    var chain = el('div', 'ontology-chain');
    ['地域課題','対象地域','データ資源','技術・手法','実装・活動','受益者・担い手','社会的効果'].forEach(function (label, i, arr) {
      var item = el('div', 'ontology-node', label);
      chain.appendChild(item);
      if (i < arr.length - 1) chain.appendChild(el('span', 'ontology-arrow', '→'));
    });
    root.appendChild(el('h3', '', '作品を読み解く関係の流れ'));
    root.appendChild(chain);
    root.appendChild(el('p', 'note', 'これは分析のための概念経路です。すべての作品が全項目を持つとは限らず、関係は根拠を確認して付与します。'));

    root.appendChild(el('h3', '', '概念クラス（' + data.classes.length + '）'));
    var grid = el('div', 'ontology-grid');
    data.classes.forEach(function (item) {
      var card = el('article', 'ontology-card');
      card.appendChild(el('strong', '', item.label));
      card.appendChild(el('code', '', item.id));
      card.appendChild(el('p', '', item.description));
      if (item.source_fields) card.appendChild(el('small', '', '元データ：' + item.source_fields.join(' / ')));
      if (item.evidence) card.appendChild(el('small', '', '根拠区分：' + item.evidence));
      grid.appendChild(card);
    });
    root.appendChild(grid);

    root.appendChild(el('h3', '', '関係（' + data.relations.length + '）'));
    var table = el('table', 'ontology-table');
    var head = el('tr');
    ['関係名','始点','終点','意味'].forEach(function (v) { head.appendChild(el('th','',v)); });
    table.appendChild(head);
    data.relations.forEach(function (r) {
      var tr = el('tr');
      [r.label, r.domain, r.range, r.description].forEach(function (v) { tr.appendChild(el('td','',v)); });
      table.appendChild(tr);
    });
    root.appendChild(table);

    root.appendChild(el('h3', '', '分析の手順'));
    var steps = el('ol', 'ontology-steps');
    data.analytical_workflow.forEach(function (s) {
      var li = el('li');
      li.appendChild(el('strong','',s.label));
      li.appendChild(el('span','',s.detail));
      steps.appendChild(li);
    });
    root.appendChild(steps);

    root.appendChild(el('h3', '', '根拠のレベル'));
    var evidence = el('div', 'ontology-evidence');
    data.evidence_levels.forEach(function (e) {
      var p = el('p');
      p.appendChild(el('strong','',e.label + '：'));
      p.appendChild(document.createTextNode(e.description));
      evidence.appendChild(p);
    });
    root.appendChild(evidence);
  }
  window.renderUdcOntology = function () {
    if (started) return;
    started = true;
    var status = document.getElementById('ontology-status');
    fetch('data/udc_ontology.json')
      .then(function (response) { if (!response.ok) throw new Error('HTTP ' + response.status); return response.json(); })
      .then(function (data) {
        render(data);
        status.textContent = 'オントロジー定義を読み込みました。概念 ' + data.classes.length + '件、関係 ' + data.relations.length + '件。';
      })
      .catch(function (error) {
        started = false;
        status.textContent = 'オントロジーを読み込めませんでした（' + error.message + '）。';
      });
  };
  var button = document.getElementById('tab-btn-ontology');
  if (button) button.addEventListener('click', window.renderUdcOntology);
  if (location.hash === '#ontology') window.renderUdcOntology();
})();
