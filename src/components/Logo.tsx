import logoWhite from '../assets/logo-white.svg'

/** The llama in white on a 32 px square with an 8 px radius, filled with the brand gradient. */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={className}
      style={{ display: 'inline-flex', width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8, background: 'linear-gradient(120deg, #52a8ff 14.644%, #5fdddd 85.356%)', flexShrink: 0 }}
    >
      <img src={logoWhite} alt="" width={11} height={24} />
    </span>
  )
}
