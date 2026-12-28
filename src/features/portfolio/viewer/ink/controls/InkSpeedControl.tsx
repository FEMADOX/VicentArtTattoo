import { useId } from 'react'
import Slider from '@/components/ui/slider'
import { inlineArtworkStyles } from '@/features/portfolio/styles'
import cn from '@/lib/utils'

const styles = {
  root: 'flex flex-wrap items-center gap-3 px-4 font-label text-xs text-body [&>span]:whitespace-nowrap [&>span:last-child]:min-w-[4ch] [&>span:last-child]:text-right [&>span:last-child]:tabular-nums'
}

type InkSpeedControlProps = {
  speed: number
  disabled: boolean
  onChange: (values: number[]) => void
  inlineGallery?: boolean | undefined
}

const InkSpeedControl = ({
  speed,
  disabled,
  onChange,
  inlineGallery
}: InkSpeedControlProps) => {
  const id = useId()
  return (
    <div
      className={cn(
        styles.root,
        inlineGallery ? inlineArtworkStyles.speed : 'mb-4'
      )}
    >
      <span id={id}>Drawing speed</span>
      <Slider
        className="min-w-0 flex-1 hover:cursor-pointer"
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
