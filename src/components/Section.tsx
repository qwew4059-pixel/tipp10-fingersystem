import type { ReactNode } from 'react'

type SectionProps = {
  id?: string
  className?: string
  labelledBy?: string
  children: ReactNode
}

/** Standard page section with the centred container inside. */
export function Section({ id, className, labelledBy, children }: SectionProps) {
  return (
    <section
      id={id}
      className={className ? `section ${className}` : 'section'}
      aria-labelledby={labelledBy}
    >
      <div className="container">{children}</div>
    </section>
  )
}
