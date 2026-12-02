export const pct = (n: number) => `${n.toFixed(1)}%`
export const num = (n: number) => n.toLocaleString('en-US')
export const plural = (n: number, one: string, many = `${one}s`) => (n === 1 ? one : many)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const parseISO = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return { y, m, d }
}
export const toISO = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
export const longDate = (iso: string) => {
  const { y, m, d } = parseISO(iso)
  return `${MONTHS[m - 1]} ${d}, ${y}`
}
export const shortDate = (iso: string) => {
  const { m, d } = parseISO(iso)
  return `${MONTHS[m - 1]} ${d}`
}
export const monthName = (m: number) => MONTHS[m - 1]
export const daysInMonth = (y: number, m: number) => new Date(y, m, 0).getDate()
