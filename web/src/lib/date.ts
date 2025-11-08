import dayjs from 'dayjs'

/**
 * Formats a date value to "dd/mm/yyyy hh:mm"
 * @param date Date | string | number (valid date parsable by dayjs)
 * @returns string in format "dd/mm/yyyy hh:mm"
 */
export function formatDate(date: Date | string | number): string {
  return dayjs(date).format('DD/MM/YYYY HH:mm')
}
