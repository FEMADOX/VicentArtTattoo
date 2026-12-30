import * as m from 'motion/react-m'
import type { DrawingSvgProps } from '@/features/portfolio/viewer/types'
import DepthFilter from './DepthFilter'
import DrawingStroke from './DrawingStroke'
import ImageLayer from './ImageLayer'
import StrokeMask from './StrokeMask'
import TattooMachine from './TattooMachine'

const DrawingSvg = ({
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
}: DrawingSvgProps) => {
  const regionId = `${idPrefix}-region`
  const inkDepthId = `${idPrefix}-ink-depth`

  const passes = (['shading', 'color'] as const).map(pass => ({
    pass,
    maskId: `${idPrefix}-${pass}-mask`
  }))

  return (
    <m.svg
      ref={svgRef}
      className="pointer-events-none absolute inset-0 z-3 size-full"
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
          <DepthFilter
            id={inkDepthId}
            width={image.width}
            height={image.height}
          />
        )}

        {passes.map(({ pass, maskId }) => (
          <StrokeMask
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
          <ImageLayer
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

        <TattooMachine needleRef={needleRef} />
      </m.g>
      {enhanceBlacks && (
        <m.g
          data-ink-depth=""
          className="group-data-[ink-state=complete]/ink:opacity-100!"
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

export default DrawingSvg
