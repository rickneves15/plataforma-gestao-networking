export function formatDate(
  date: Date | string | number | undefined,
  opts: Intl.DateTimeFormatOptions = {},
) {
  if (!date) return ''

  try {
    return new Intl.DateTimeFormat('en-US', {
      month: opts.month ?? 'long',
      day: opts.day ?? 'numeric',
      year: opts.year ?? 'numeric',
      ...opts,
    }).format(new Date(date))
  } catch (_err) {
    return ''
  }
}

export function formatPrice(
  value: number | string | undefined,
  opts: { currency?: string; locale?: string } = {},
): string {
  if (
    value === undefined ||
    value === null ||
    value === '' ||
    isNaN(Number(value))
  ) {
    return ''
  }
  try {
    const { currency = 'BRL', locale = 'pt-BR' } = opts
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value))
  } catch (_err) {
    return ''
  }
}
