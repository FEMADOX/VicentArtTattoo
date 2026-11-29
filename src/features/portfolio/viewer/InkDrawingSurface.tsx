import type { RefCallback } from 'react'
import * as m from 'motion/react-m'
import InkDrawingSvg, { type InkDrawingSvgProps } from './InkDrawingSvg'

const styles = {
  original: 'relative z-2 block h-auto w-full group-data-[ink-state=complete]/ink:opacity-100!',
  paper: 'absolute inset-0 z-0 bg-[#f2f2f2]'
}

export type InkDrawingSurfaceProps = InkDrawingSvgProps & {
  displayed: { src: string, srcSet?: string }
  showSketch: boolean
  imageRef: RefCallback<HTMLImageElement>
}

const InkDrawingSurface = ({ image, displayed, photoOpacity, showSketch, imageRef, ...svgProps }: InkDrawingSurfaceProps) =>
  (
    <>
      <span className={styles.paper} hidden={!showSketch} />
      <m.img
        ref={imageRef}
        className={styles.original}
        src={displayed.src}
        srcSet={displayed.srcSet}
        sizes={image.sizes}
        alt={image.alt}
        width={image.width}
        height={image.height}
        decoding="async"
        draggable={false}
        style={{ opacity: photoOpacity }}
      />
      <InkDrawingSvg {...svgProps} image={image} photoOpacity={photoOpacity} />
    </>
  )

export default InkDrawingSurface
