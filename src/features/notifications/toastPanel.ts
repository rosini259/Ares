export const AUTO_OPEN_TOAST_LIMIT = 3

export function shouldOpenToastPanel(activeCount: number, isDesktop: boolean): boolean {
  return isDesktop && activeCount <= AUTO_OPEN_TOAST_LIMIT
}
