// Lê as cores diretamente dos design tokens (styles/tokens.css) em vez de
// duplicar valores hex aqui — trocar a paleta no tokens.css já reflete nos gráficos.
function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function getChartColors() {
  return {
    series1: cssVar("--color-series-1"),
    series2: cssVar("--color-series-2"),
    grid: cssVar("--color-chart-grid"),
    axis: cssVar("--color-chart-axis"),
    textMuted: cssVar("--color-text-muted"),
    textSecondary: cssVar("--color-text-secondary"),
    surface: cssVar("--color-surface"),
  };
}
