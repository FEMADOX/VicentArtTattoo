import type { TattooImage } from '@/features/portfolio/types'

type ImageLayerProps = {
  image: TattooImage
  pass: 'shading' | 'color'
  maskId: string
  inkDepthId: string
  enhanceBlacks: boolean
  depthVisibility: 'visible' | 'hidden'
}

const ImageLayer = ({
  image,
  pass,
  maskId,
  inkDepthId,
  enhanceBlacks,
  depthVisibility
}: ImageLayerProps) => {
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

export default ImageLayer
