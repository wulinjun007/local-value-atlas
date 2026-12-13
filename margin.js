// Capacity is an upper bound, not a sales forecast.
(() => {
  const el = id => document.getElementById(id);
  function showCapacity() {
    const n = Number(el('capacity').value);
    const limit = n * 80 - 300;
    const cost = 150 + 8 * 100;
    el('cap').textContent = n;
    el('ceiling').textContent = limit < 0 ? '推广费尚未收回' : '¥' + limit.toLocaleString('zh-CN');
    el('ceiling-bar').style.width = Math.max(limit, 0) / 29 + '%';
    el('floor-bar').style.width = cost / 29 + '%';
    el('gap').textContent = limit < 0
      ? '即使免收服务费，店主也还差 ' + (-limit) + ' 元才能收回推广费。'
      : limit <= cost
        ? '还差 ' + (cost - limit) + ' 元。先缩小服务范围，或减少交付工时。'
        : '双方保本的报价区间是 950 至 ' + limit + ' 元。空档填不满，上限还会下降。';
  }
  el('capacity').addEventListener('input', showCapacity);
  el('carry-volume').addEventListener('click', () => {
    document.querySelector('[data-calc-mode="service"]').click();
    el('reset-calc').click();
    el('orders').value = el('capacity').value;
    el('orders').dispatchEvent(new Event('input'));
  });
  showCapacity();
})();
