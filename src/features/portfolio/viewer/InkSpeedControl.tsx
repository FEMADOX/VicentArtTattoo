import { useId } from 'react'
import Slider from '@/components/ui/slider'

const styles = {
  root: 'mb-4 flex flex-wrap items-center gap-3 font-mono text-xs text-body [&>span]:whitespace-nowrap [&>span:last-child]:min-w-[4ch] [&>span:last-child]:text-right [&>span:last-child]:tabular-nums px-4'
}

type InkSpeedControlProps = {
  speed: number
  disabled: boolean
  onChange: (values: number[]) => void
}

const InkSpeedControl = ({
  speed,
  disabled,
  onChange
}: InkSpeedControlProps) => {
  const id = useId()
  return (
    <div className={styles.root}>
      <span id={id}>Drawing speed</span>
      <Slider
        className="min-w-0 flex-1"
        aria-labelledby={id}
        min={0.25}
        max={2}
        step={0.25}
        value={[speed]}
        onValueChange={onChange}
        disabled={disabled}
        aria-valuetext={`${speed} times normal speed`}
      />
      <span aria-hidden="true">{speed}x</span>
    </div>
  )
}

export default InkSpeedControl
