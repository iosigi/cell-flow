declare module 'vitest-axe' {
  export function axe(element: Element | Document): Promise<import('axe-core').AxeResults>
  export const toHaveNoViolations: Record<string, unknown>
}

declare module 'vitest-axe/matchers' {
  export const toHaveNoViolations: Record<string, unknown>
}
