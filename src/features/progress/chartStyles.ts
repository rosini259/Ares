export const CHART_MARGIN = { top: 8, right: 16, bottom: 8, left: 0 }

export function chartMargin(isRtl: boolean) {
  return isRtl ? { top: 8, right: 0, bottom: 8, left: 16 } : CHART_MARGIN
}

export function xAxisProps(isRtl: boolean) {
  return {
    reversed: isRtl,
    stroke: 'hsl(var(--muted-foreground))',
    fontSize: 12,
  }
}

export function yAxisProps(isRtl: boolean): {
  orientation: 'left' | 'right'
  stroke: string
  fontSize: number
} {
  return {
    orientation: isRtl ? 'right' : 'left',
    stroke: 'hsl(var(--muted-foreground))',
    fontSize: 12,
  }
}

export const CHART_TOOLTIP_STYLE = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  color: 'hsl(var(--foreground))',
  borderRadius: '6px',
}

export const CHART_TOOLTIP_TEXT_STYLE = { color: 'hsl(var(--foreground))' }
