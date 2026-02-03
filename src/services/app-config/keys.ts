export const appConfigQueryKeys = {
  list: (key: string, type: 'string' | 'json') =>
    ['app-config', key, type] as const,
}
