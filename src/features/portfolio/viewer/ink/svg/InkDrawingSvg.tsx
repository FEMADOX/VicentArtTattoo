import type { MotionValue } from 'motion/react'
import * as m from 'motion/react-m'
import type { RefObject } from 'react'
import type { TattooImage } from '@/features/portfolio/types'
import type { InkFillPattern } from '@/features/portfolio/utils/ink-drawing'
import DrawingStroke from './DrawingStroke'
import InkDepthFilter from './InkDepthFilter'
import InkImageLayer from './InkImageLayer'
import InkStrokeMask from './InkStrokeMask'
import InkTattooMachine from './InkTattooMachine'

const styles = {
  sketch: 'pointer-events-none absolute inset-0 z-3 size-full',
  inkDepth: 'group-data-[ink-state=complete]/ink:opacity-100!'
}

type InkOpacity = {
  photo: MotionValue<number>
  surface: MotionValue<number>
  contours: MotionValue<number>
}

type Visibility = 'visible' | 'hidden'

type InkVisibility = {
  svg: Visibility
  overlay: Visibility
  depth: Visibility
}

type InkSvgRef = {
  svg: RefObject<SVGSVGElement | null>
  needle: RefObject<SVGGElement | null>
}

export type InkDrawingSvgProps = {
  image: TattooImage
  fill: InkFillPattern
  paths: readonly string[]
  opacity: InkOpacity
  visibility: InkVisibility
  refs: InkSvgRef
  idPrefix: string
  enhanceBlacks: boolean
}

const InkDrawingSvg = ({
  image,
  fill,
  paths,
  opacity: {
    photo: photoOpacity,
    surface: surfaceOpacity,
    contours: contoursOpacity
  },
  visibility: {
    svg: svgVisibility,
    overlay: overlayVisibility,
    depth: depthVisibility
  },
  refs: { svg: svgRef, needle: needleRef },
  idPrefix,
  enhanceBlacks
}: InkDrawingSvgProps) => {
  const regionId = `${idPrefix}-region`
  const inkDepthId = `${idPrefix}-ink-depth`

  const passes = (['shading', 'color'] as const).map(pass => ({
    pass,
    maskId: `${idPrefix}-${pass}-mask`
  }))

  return (
    <m.svg
      ref={svgRef}
      className={styles.sketch}
      viewBox={`0 0 ${image.width} ${image.height}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
      style={{ visibility: svgVisibility }}
    >
      <defs>
        <clipPath id={regionId} clipPathUnits="userSpaceOnUse">
          <path d={fill.region} data-ink-region="" />
        </clipPath>

        {enhanceBlacks && (
          <InkDepthFilter
            id={inkDepthId}
            width={image.width}
            height={image.height}
          />
        )}

        {passes.map(({ pass, maskId }) => (
          <InkStrokeMask
            key={pass}
            id={maskId}
            regionId={regionId}
            width={image.width}
            height={image.height}
            fill={fill}
            pass={pass}
          />
        ))}
      </defs>

      <m.g
        data-ink-animation=""
        style={{ opacity: surfaceOpacity, visibility: overlayVisibility }}
      >
        {passes.map(({ pass, maskId }) => (
          <InkImageLayer
            key={pass}
            image={image}
            pass={pass}
            maskId={maskId}
            inkDepthId={inkDepthId}
            enhanceBlacks={enhanceBlacks}
            depthVisibility={depthVisibility}
          />
        ))}

        <m.g style={{ opacity: contoursOpacity }}>
          {paths.map(d => (
            <DrawingStroke key={d} d={d} pass="outline" width={2} />
          ))}
        </m.g>

        <InkTattooMachine needleRef={needleRef} />
      </m.g>
      {enhanceBlacks && (
        <m.g
          data-ink-depth=""
          className={styles.inkDepth}
          style={{ opacity: photoOpacity, visibility: depthVisibility }}
        >
          <image
            href={image.src}
            width={image.width}
            height={image.height}
            clipPath={`url(#${regionId})`}
            filter={`url(#${inkDepthId})`}
          />
        </m.g>
      )}
    </m.svg>
  )
}

export default InkDrawingSvg
