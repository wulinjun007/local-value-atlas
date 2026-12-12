(function (root) {
  'use strict';
  function validNumbers(values) {
    if (values.some(v => typeof v !== 'number' || !Number.isFinite(v) || v < 0)) {
      throw new RangeError('请输入完整、有限的非负数值。');
    }
  }
  function service(v) {
    validNumbers([v.orders,v.margin,v.savings,v.marketing,v.fee,v.losses,v.cash,v.hours,v.hourly]);
    if (!Number.isInteger(v.orders)) throw new RangeError('订单笔数应为整数。');
    const customerCost = v.marketing + v.fee + v.losses;
    const customer = v.orders * v.margin + v.savings - customerCost;
    const provider = v.fee - v.cash - v.hours * v.hourly;
    const uncovered = Math.max(0, customerCost - v.savings);
    const breakEven = uncovered === 0 ? 0 : v.margin > 0 ? Math.ceil(uncovered / v.margin) : null;
    return {customer,provider,breakEven,customerCost,contribution:v.orders*v.margin};
  }
  function personal(v) {
    validNumbers([v.revenue,v.cost,v.hours,v.target]);
    if (v.hours <= 0) throw new RangeError('全部投入工时须大于 0。');
    const income = v.revenue - v.cost;
    return {income,hourly:income/v.hours,economic:income-v.hours*v.target};
  }
  const api = {service,personal};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AtlasMath = api;
})(typeof window === 'undefined' ? globalThis : window);
