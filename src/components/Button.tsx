import type { ButtonHTMLAttributes, MouseEvent } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'outline' | 'ghost'
  size?: 'sm' | 'lg'
  /** Keep keyboard focus in the lesson when the button is clicked. */
  keepFocus?: boolean
}

/** Shared button for the `.btn` design system. */
export function Button({
  variant = 'primary',
  size,
  keepFocus = false,
  className,
  type = 'button',
  onMouseDown,
  ...props
}: ButtonProps) {
  const classes = ['btn', `btn--${variant}`, size ? `btn--${size}` : null, className]
    .filter(Boolean)
    .join(' ')

  const handleMouseDown = keepFocus
    ? (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault()
        onMouseDown?.(event)
      }
    : onMouseDown

  return (
    <button {...props} type={type} className={classes} onMouseDown={handleMouseDown} />
  )
}
