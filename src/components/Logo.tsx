import logo from '../assets/logo.svg'
import logoWhite from '../assets/logo-white.svg'

/** Sample: `?logo=tile` in the address bar draws the llama white on a 4 px-radius square filled with the brand gradient. */
export const LOGO_TILE = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('logo') === 'tile'

export function Logo({ className }: { className?: string }) {
  if (LOGO_TILE) {
    return (
      <span
        className={className}
        style={{ display: 'inline-flex', width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 4, background: 'linear-gradient(120deg, #52a8ff 14.644%, #5fdddd 85.356%)', flexShrink: 0 }}
      >
        <img src={logoWhite} alt="" width={11} height={24} />
      </span>
    )
  }
  return <img src={logo} alt="" width={24} height={36} className={className} />
}
