import type { TattooImage } from '@/features/portfolio/types'

type InkImageLayerProps = {
  image: TattooImage
  pass: 'shading' | 'color'
  maskId: string
  inkDepthId: string
  enhanceBlacks: boolean
  depthVisibility: 'visible' | 'hidden'
}

const InkImageLayer = ({
  image,
  pass,
  maskId,
  inkDepthId,
  enhanceBlacks,
  depthVisibility
}: InkImageLayerProps) => {
  const imageProps = {
    href: image.src,
    width: image.width,
    height: image.height,
    mask: `url(#${maskId})`
  }

  return (
    <>
      <image
        {...imageProps}
        data-ink-layer={pass}
        className={pass === 'shading' ? 'grayscale' : undefined}
      />
      {enhanceBlacks && (
        <image
          {...imageProps}
          data-ink-depth-pass={pass}
          filter={`url(#${inkDepthId})`}
          visibility={depthVisibility}
        />
      )}
    </>
  )
}

export default InkImageLayer
