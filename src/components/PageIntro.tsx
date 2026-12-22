import type { ReactNode } from 'react'

type Props = {
  kicker: string
  title: ReactNode
  desc?: ReactNode
  action?: ReactNode
  /** Reserve space for the typewriter heading so the layout does not jump. */
  typedBlock?: boolean
}

/** Top of a subpage: kicker, page title, description and an optional action. */
export function PageIntro({ kicker, title, desc, action, typedBlock = false }: Props) {
  return (
    <div className="page-intro">
      <div className="container">
        <div className="section-heading">
          <div className="section-heading-main">
            <p className="mono-kicker">{kicker}</p>
            <h1 className="page-title" data-typed-block={typedBlock ? '' : undefined}>
              {title}
            </h1>
            {desc && <p className="section-heading-desc">{desc}</p>}
          </div>
          {action && <div className="section-heading-action">{action}</div>}
        </div>
      </div>
    </div>
  )
}
