import type { ReactNode } from 'react'

type RangeSettingProps = {
  label: string
  min: number
  max: number
  step: number
  value: number
  output: string
  onChange: (value: number) => void
}

/** Labelled range input with a live output value. */
export function RangeSetting({ label, min, max, step, value, output, onChange }: RangeSettingProps) {
  return (
    <label className="trainer-setting trainer-setting--range">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <output>{output}</output>
    </label>
  )
}

type CheckSettingProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  title?: string
  name?: string
  type?: 'checkbox' | 'radio'
  children: ReactNode
}

/** Checkbox or radio row with the shared `.trainer-check` layout. */
export function CheckSetting({
  checked,
  onChange,
  title,
  name,
  type = 'checkbox',
  children,
}: CheckSettingProps) {
  return (
    <label className="trainer-check" title={title}>
      <input
        type={type}
        name={name}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{children}</span>
    </label>
  )
}
