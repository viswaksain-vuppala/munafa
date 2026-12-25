// engine.js
// Munafa recommendation engine.
// Implements a real newsvendor (single-period inventory) model for reorder
// quantities, plus an elasticity-based markdown suggestion for stock that
// won't sell through before it expires. No dependencies, runs identically
// in the browser (as window.MunafaEngine) and in Node (module.exports).

(function (root, factory) {
  var mod = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = mod;
  } else {
    root.MunafaEngine = mod;
  }
})(typeof self !== "undefined" ? self : this, function () {
  // Rational approximation of the inverse standard normal CDF (Acklam's algorithm).
  // Lets us compute the newsvendor critical-ratio z-score without a stats library.
  function inverseNormalCDF(p) {
    if (p <= 0) return -6;
    if (p >= 1) return 6;
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    var plow = 0.02425, phigh = 1 - plow, q, r;
    if (p < plow) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
    } else if (p <= phigh) {
      q = p - 0.5; r = q * q;
      return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
    } else {
      q = Math.sqrt(-2 * Math.log(1 - p));
      return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
    }
  }

  function mean(arr) { return arr.reduce(function (s, v) { return s + v; }, 0) / arr.length; }
  function stdDev(arr) {
    var m = mean(arr);
    var v = arr.reduce(function (s, x) { return s + Math.pow(x - m, 2); }, 0) / arr.length;
    return Math.sqrt(v) || 0.0001;
  }

  // Optimal order-up-to level: mu_leadtime + z(critical ratio) * sigma_leadtime.
  // Cu = underage cost (margin lost per unit if you stock out).
  // Co = overage cost (net loss per unit left unsold/spoiled).
  function newsvendorOrderQty(salesHistory, leadTimeDays, unitCost, sellPrice, salvageValue) {
    salvageValue = salvageValue || 0;
    var dailyMean = mean(salesHistory);
    var dailyStd = stdDev(salesHistory);
    var muLead = dailyMean * leadTimeDays;
    var sigmaLead = dailyStd * Math.sqrt(leadTimeDays);

    var Cu = Math.max(sellPrice - unitCost, 0.01);
    var Co = Math.max(unitCost - salvageValue, 0.01);
    var criticalRatio = Cu / (Cu + Co);
    var z = inverseNormalCDF(criticalRatio);
    var orderUpToLevel = Math.max(0, Math.round(muLead + z * sigmaLead));

    return { dailyMean: dailyMean, dailyStd: dailyStd, criticalRatio: criticalRatio, z: z, orderUpToLevel: orderUpToLevel };
  }

  // Constant-elasticity markdown suggestion: if current stock won't sell
  // through before expiry at the current pace, back-solve the discount %
  // needed to move the shortfall in time.
  function markdownSuggestion(currentStock, avgDailySales, daysToExpiry, elasticity) {
    elasticity = elasticity || 1.6;
    var projectedSales = avgDailySales * daysToExpiry;
    var shortfall = currentStock - projectedSales;

    if (daysToExpiry <= 0) {
      return { needed: currentStock > 0, markdownPct: currentStock > 0 ? 70 : 0, projectedSales: 0, shortfall: Math.max(0, Math.round(currentStock)) };
    }
    if (shortfall <= 0) {
      return { needed: false, markdownPct: 0, projectedSales: Math.round(projectedSales), shortfall: 0 };
    }

    var requiredMultiplier = currentStock / Math.max(projectedSales, 0.5);
    var markdownPct = (Math.pow(requiredMultiplier, 1 / elasticity) - 1) * 100;
    markdownPct = Math.min(70, Math.max(5, Math.round(markdownPct / 5) * 5));

    return { needed: true, markdownPct: markdownPct, projectedSales: Math.round(projectedSales), shortfall: Math.round(shortfall) };
  }

  function analyzeProduct(product) {
    var nv = newsvendorOrderQty(product.salesHistory, product.leadTimeDays, product.unitCost, product.sellPrice);
    var md = markdownSuggestion(product.currentStock, nv.dailyMean, product.daysToExpiry);
    var spoilageRiskRupees = md.needed ? Math.round(md.shortfall * product.unitCost) : 0;
    return {
      dailyMean: nv.dailyMean, dailyStd: nv.dailyStd, criticalRatio: nv.criticalRatio,
      orderUpToLevel: nv.orderUpToLevel, markdown: md, spoilageRiskRupees: spoilageRiskRupees,
    };
  }

  return { newsvendorOrderQty: newsvendorOrderQty, markdownSuggestion: markdownSuggestion, analyzeProduct: analyzeProduct, mean: mean, stdDev: stdDev, inverseNormalCDF: inverseNormalCDF };
});
