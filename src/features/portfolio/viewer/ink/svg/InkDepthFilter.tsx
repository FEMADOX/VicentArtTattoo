type InkDepthFilter = {
  id: string
  width: number
  height: number
}

const InkDepthFilter = ({ id, width, height }: InkDepthFilter) => (
  <filter
    id={id}
    filterUnits="userSpaceOnUse"
    x={0}
    y={0}
    width={width}
    height={height}
    colorInterpolationFilters="sRGB"
  >
    {/* Favor dark neutral tones over skin and colored highlights. */}
    <feColorMatrix
      type="matrix"
      values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.4252 5.0696 -3.6444 0 1"
    />
    <feComponentTransfer>
      <feFuncA type="linear" slope={0.34} />
    </feComponentTransfer>
    <feComposite in2="SourceAlpha" operator="in" />
  </filter>
)

export default InkDepthFilter
