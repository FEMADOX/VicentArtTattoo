import * as m from 'motion/react-m'
import type { RefObject } from 'react'
import inlineArtworkStyles from '@/features/portfolio/styles'
import InkDrawingSvg, { type InkDrawingSvgProps } from './svg/InkDrawingSvg'

export type InkDrawingSurfaceProps = InkDrawingSvgProps & {
  displayed: { src: string; srcSet?: string }
  showSketch: boolean
  imageRef: RefObject<HTMLImageElement | null>
  inlineGallery?: boolean | undefined
}

const InkDrawingSurface = ({
  image,
  displayed,
  opacity,
  showSketch,
  imageRef,
  inlineGallery,
  ...svgProps
}: InkDrawingSurfaceProps) => (
  <>
    <span className="absolute inset-0 z-0 bg-[#f2f2f2]" hidden={!showSketch} />
    <m.img
      ref={imageRef}
      className={`z-2 block group-data-[ink-state=complete]/ink:opacity-100! ${inlineGallery ? inlineArtworkStyles.photo : 'relative h-auto w-full'}`}
      src={displayed.src}
      srcSet={displayed.srcSet}
      sizes={image.sizes}
      alt={image.alt}
      width={image.width}
      height={image.height}
      decoding="async"
      draggable={false}
      style={{ opacity: opacity.photo }}
    />
    <InkDrawingSvg {...svgProps} image={image} opacity={opacity} />
  </>
)

export default InkDrawingSurface
