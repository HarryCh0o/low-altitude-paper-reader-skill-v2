const byId = (id) => document.getElementById(id);
const valueOf = (id) => Number(byId(id).value);
const show = (id, text) => { byId(id).textContent = text; };

function updateOn(ids, update, eventName = 'input') {
  for (const id of ids) byId(id).addEventListener(eventName, update);
  update();
}

function useOption(name, update) {
  const options = Array.from(document.getElementsByName(name));
  const active = () => update(options.find((option) => option.checked).value);
  for (const option of options) option.addEventListener('change', active);
  active();
}

function svg(tag, attributes, label) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  if (label !== undefined) element.textContent = label;
  return element;
}

updateOn(['wind-angle'], () => {
  const angle = valueOf('wind-angle');
  show('angle-value', angle + '°');
  show('city-wind', '建筑不变，来流角度为 ' + angle + '°');
  byId('city-arrow').setAttribute('transform', 'rotate(' + angle + ' 80 60)');
  byId('reference-buildings').setAttribute('transform', 'rotate(' + (-angle) + ' 80 60)');
});

updateOn(['wind-speed-slider'], () => {
  const speed = valueOf('wind-speed-slider');
  const ratio = speed / 4;
  show('speed-value', speed.toFixed(1) + ' m/s');
  show('scale-result', '参考背景风速：4 m/s · 缩放系数：' + ratio.toFixed(2));
  const examples = [['sheltered', 1.5], ['open-field', 4], ['accelerated', 5.5]];
  for (const [id, reference] of examples) show(id, (ratio * reference).toFixed(2) + ' m/s');
});

const corridorData = {
  full: [150, 12.5, '15 秒'],
  half: [75, 12.4, '—'],
  fifth: [30, 12.4, '3 秒'],
  tenth: [15, 12.4, '—'],
};
useOption('corridor-width', (choice) => {
  const [height, energy, time] = corridorData[choice];
  const area = byId('corridor-area');
  area.setAttribute('height', height);
  area.setAttribute('y', 80 - height / 2);
  show('corridor-energy', energy + ' Wh/km');
  show('corridor-time', time);
});

updateOn(['ground-speed', 'along-wind'], () => {
  const ground = valueOf('ground-speed');
  const wind = valueOf('along-wind');
  const airspeed = ground - wind;
  const regime = wind === 0 ? '无风' : wind < 0 ? '逆风' : '顺风';
  show('ground-value', ground + ' m/s');
  show('along-value', wind + ' m/s（' + regime + '）');
  show('airspeed-result', airspeed + ' m/s');
  show('drag-result', ((airspeed / ground) ** 2).toFixed(2) + ' 倍');
  const center = 250;
  const windTip = center + wind * 17;
  const arrow = byId('along-arrow');
  arrow.setAttribute('d', wind === 0 ? '' : [
    'M', center, 50, 'L', windTip, 50,
    'm', -Math.sign(wind) * 8, -5,
    'L', windTip, 50, 'l', -Math.sign(wind) * 8, 5,
  ].join(' '));
  byId('along-origin').setAttribute('opacity', wind === 0 ? 1 : 0);
});

function selectable(group, resultId) {
  const buttons = Array.from(group.querySelectorAll('[data-value]'));
  function activate(button) {
    for (const other of buttons) {
      const isActive = button === other;
      other.setAttribute('aria-pressed', String(isActive));
      other.classList.toggle('is-active', isActive);
    }
    show(resultId, button.dataset.label + '：' + button.dataset.value);
  }
  for (const button of buttons) {
    button.addEventListener('click', () => activate(button));
    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') activate(button);
    });
    if (button.tagName.toLowerCase() !== 'button') {
      button.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        activate(button);
      });
    }
  }
  activate(buttons[0]);
}

selectable(byId('savings-plot'), 'savings-result');
selectable(byId('energy-bars'), 'energy-result');

const losses = [
  [0, 1.8, 1.95], [10, 1.15, 1.32], [20, .85, 1.02], [30, .64, .81], [40, .48, .7],
  [50, .36, .65], [60, .28, .7], [70, .22, .83], [80, .18, .98], [90, .15, 1.1],
];
const chartX = (epoch) => 54 + epoch * 4.8;
const chartY = (loss) => 190 - loss * 75;
const axes = byId('loss-axes');

for (const tick of [0, .5, 1, 1.5, 2]) {
  const y = chartY(tick);
  axes.append(
    svg('line', { x1: 54, y1: y, x2: 486, y2: y, class: 'chart-grid' }),
    svg('text', { x: 42, y: y + 4, 'text-anchor': 'end' }, tick),
  );
}
for (const [epoch] of losses) {
  axes.append(svg('text', { x: chartX(epoch), y: 214, 'text-anchor': 'middle' }, epoch));
}
for (const [id, column] of [['train-line', 1], ['val-line', 2]]) {
  const points = losses.map((row) => chartX(row[0]) + ',' + chartY(row[column])).join(' ');
  byId(id).setAttribute('points', points);
}

function showLoss() {
  const [epoch, training, validation] = losses[valueOf('epoch') / 10];
  const x = chartX(epoch);
  byId('loss-cursor').setAttribute('x1', x);
  byId('loss-cursor').setAttribute('x2', x);
  for (const [id, loss] of [['train-point', training], ['val-point', validation]]) {
    const point = byId(id);
    point.setAttribute('cx', x);
    point.setAttribute('cy', chartY(loss));
  }
  show('epoch-value', 'Epoch ' + epoch);
  show('train-result', training.toFixed(2) + ' m/s');
  show('validation-result', validation.toFixed(2) + ' m/s');
}

updateOn(['epoch'], showLoss);

const lossChart = byId('loss-chart');
function selectEpochFromPosition(event) {
  const bounds = lossChart.getBoundingClientRect();
  const x = 520 * (event.clientX - bounds.left) / bounds.width;
  const index = Math.max(0, Math.min(losses.length - 1, Math.round((x - 54) / 48)));
  const input = byId('epoch');
  if (Number(input.value) === losses[index][0]) return;
  input.value = losses[index][0];
  showLoss();
}
lossChart.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'mouse') selectEpochFromPosition(event);
});
lossChart.addEventListener('click', selectEpochFromPosition);

const blockGroups = [
  ['training', 23, '训练区域'], ['validation', 3, '验证区域'], ['unseen', 7, '未见区域'],
];
const splitGrid = byId('split-grid');
for (const [kind, count] of blockGroups) {
  for (let index = 0; index < count; index++) {
    const tile = document.createElement('span');
    tile.classList.add('block', kind);
    tile.dataset.kind = kind;
    const radius = (index % 4) + 2;
    const map = svg('svg', { viewBox: '0 0 28 20', 'aria-hidden': 'true' });
    map.append(
      svg('rect', { x: 4, y: 4, width: radius + 1, height: 8, fill: 'currentColor' }),
      svg('rect', { x: 13, y: 2 + index % 5, width: 5, height: 6, fill: 'currentColor' }),
      svg('rect', { x: 9, y: 14, width: 9, height: 3, fill: 'currentColor' }),
      svg('rect', { x: 22, y: 9, width: 3, height: 6, fill: 'currentColor' }),
    );
    tile.append(map);
    splitGrid.append(tile);
  }
}
useOption('split-group', (choice) => {
  const group = blockGroups.find(([key]) => key === choice);
  for (const tile of splitGrid.children) tile.classList.toggle('dimmed', Boolean(group) && tile.dataset.kind !== choice);
  show('split-result', group ? (group[2] + ' · ' + group[1] + ' 个街区') : '全部区域 · 33 个街区');
});

const heights = [
  ['A 香港', 52.4, 144], ['B 蒙特利尔', 35.9, 202.5], ['C 墨尔本', 22.5, 193.5],
  ['D 悉尼', 39.6, 240], ['E 大阪', 33, 169.5],
];

useOption('height-metric', (metric) => {
  const plot = byId('height-bars');
  plot.replaceChildren();
  for (const [city, mean, maximum] of heights) {
    const measures = [
      ['mean', '平均建筑高度', mean], ['max', '最高建筑高度', maximum],
    ];
    for (const [kind, label, value] of measures) {
      if (metric !== 'both' && metric !== kind) continue;
      const row = document.createElement('button');
      row.type = 'button';
      row.dataset.label = city + ' · ' + label;
      row.dataset.value = value + ' m';
      const name = document.createElement('span');
      name.textContent = city + ' · ' + label;
      const track = document.createElement('span');
      track.className = 'track';
      track.setAttribute('aria-hidden', 'true');
      const bar = document.createElement('span');
      bar.className = kind === 'max' ? 'bar secondary' : 'bar';
      bar.style.width = (value / 240 * 100) + '%';
      track.append(bar);
      const amount = document.createElement('strong');
      amount.textContent = row.dataset.value;
      row.append(name, track, amount);
      plot.append(row);
    }
  }
  selectable(plot, 'height-result');
});

updateOn(['patch-x', 'patch-y'], () => {
  const x = valueOf('patch-x');
  const y = valueOf('patch-y');
  byId('patch-box').setAttribute('x', (2.55 * x).toFixed(2));
  byId('patch-box').setAttribute('y', (2.55 * y).toFixed(2));
  show('patch-x-value', x);
  show('patch-y-value', y);
});

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Local browser security settings may require the selection-based fallback.
    }
  }
  const field = document.createElement('textarea');
  field.value = text;
  field.className = 'clipboard-fallback';
  field.setAttribute('readonly', '');
  document.body.append(field);
  field.select();
  const copied = document.execCommand('copy');
  field.remove();
  return copied;
}

for (const button of document.querySelectorAll('[data-copy]')) {
  button.hidden = false;
  let reset;
  button.addEventListener('click', async () => {
    const target = document.querySelector(button.dataset.copy);
    const copied = await copyToClipboard(target.textContent.trim());
    button.focus();
    button.textContent = copied ? '已复制' : '请选中文字复制';
    clearTimeout(reset);
    reset = setTimeout(() => { button.textContent = '复制提示词'; }, 1600);
  });
}

const dialog = byId('image-viewer');
if (typeof dialog.showModal === 'function') {
  for (const link of document.querySelectorAll('[data-image]')) {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.showModal();
    });
  }
}

const firstTurn = byId('first-turn');
const secondTurn = byId('follow-up');
const turnLinks = Array.from(document.querySelectorAll('.turn-link'));
function markTurn() {
  const edge = 170;
  const active = secondTurn.getBoundingClientRect().top <= edge ? secondTurn.id : firstTurn.id;
  for (const link of turnLinks) {
    if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', markTurn, { passive: true });
markTurn();
