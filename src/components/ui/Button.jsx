import Icon from './Icon'

const base =
  'group/btn inline-flex items-center justify-center gap-2 rounded-full font-semibold text-[15px] tracking-[-0.01em] ' +
  'h-12 px-6 transition-[transform,background-color,border-color,box-shadow,filter] duration-300 ease-out-soft ' +
  'hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap'

const variants = {
  primary:
    'bg-blue text-white shadow-[0_8px_30px_-8px_rgba(47,107,255,0.6),inset_0_1px_0_rgba(255,255,255,0.18)] ' +
    'hover:bg-blue-bright hover:shadow-[0_12px_40px_-8px_rgba(47,107,255,0.75),inset_0_1px_0_rgba(255,255,255,0.22)]',
  secondary:
    'bg-white/[0.03] text-ink border border-line-strong hover:border-line-blue hover:bg-white/[0.06]',
  ghost: 'text-ink-2 hover:text-ink px-3',
}

// Renders an <a> when `href` is given, otherwise a <button>.
export default function Button({ variant = 'primary', href, icon, className = '', children, ...rest }) {
  const cls = `${base} ${variants[variant]} ${className}`
  const content = (
    <>
      {children}
      {icon && (
        <Icon
          name={icon}
          size={18}
          className="transition-transform duration-300 ease-out-soft group-hover/btn:translate-x-0.5"
        />
      )}
    </>
  )
  return href ? (
    <a href={href} className={cls} {...rest}>
      {content}
    </a>
  ) : (
    <button type="button" className={cls} {...rest}>
      {content}
    </button>
  )
}
