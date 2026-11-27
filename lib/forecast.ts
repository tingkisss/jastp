// Simple Exponential Smoothing (SES)
// L_1 = x_1 ; L_t = alpha * x_t + (1 - alpha) * L_(t-1) ; prediksi bulan depan = L_n
export function ses(series: number[], alpha = 0.5): number {
  if (series.length === 0) return 0;
  let level = series[0];
  for (let t = 1; t < series.length; t++) {
    level = alpha * series[t] + (1 - alpha) * level;
  }
  return level;
}

// Pembanding (baseline): Simple Moving Average
export function sma(series: number[], window = 3): number {
  const s = series.slice(-window);
  return s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0;
}