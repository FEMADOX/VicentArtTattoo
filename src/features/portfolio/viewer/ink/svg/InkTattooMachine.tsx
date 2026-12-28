import type { RefObject } from 'react'

type InkTattooMachineProps = {
  needleRef: RefObject<SVGGElement | null>
}

const InkTattooMachine = ({ needleRef }: InkTattooMachineProps) => (
  <g
    ref={needleRef}
    data-ink-needle=""
    data-ink-machine=""
    className="opacity-0"
    stroke="#20242a"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path
      d="M -126 1 V -65 Q -126 -70 -121 -70 H -62 V -58 H -110 V -14 H -80 V 1 Z"
      fill="#30363d"
    />
    <rect x={-116} y={-19} width={57} height={7} rx={2} fill="#b7bec5" />
    <rect x={-112} y={-50} width={19} height={32} rx={4} fill="#bd7b46" />
    <rect x={-85} y={-50} width={19} height={32} rx={4} fill="#bd7b46" />
    <path
      d="M -110 -43 H -95 M -110 -36 H -95 M -110 -29 H -95 M -83 -43 H -68 M -83 -36 H -68 M -83 -29 H -68"
      fill="none"
      stroke="#e3b580"
      strokeWidth={3}
    />
    <path
      d="M -120 -59 H -65 L -51 -49 L -55 -44 L -72 -52 H -120 Z"
      fill="#c4cbd1"
    />
    <path
      d="M -75 -70 V -81 H -63 V -59"
      fill="none"
      stroke="#515b65"
      strokeWidth={6}
    />
    <path d="M -68 -82 H -58" fill="none" stroke="#c4cbd1" strokeWidth={5} />
    <circle cx={-119} cy={-63} r={3} fill="#dbe0e4" />
    <circle cx={-119} cy={-7} r={3} fill="#dbe0e4" />
    <path d="M -79 -13 L -66 -5" fill="none" stroke="#9aa4ad" strokeWidth={7} />
    <rect x={-79} y={-12} width={44} height={24} rx={8} fill="#30363d" />
    <path
      d="M -70 -9 V 9 M -62 -10 V 10 M -54 -10 V 10 M -46 -10 V 10"
      fill="none"
      stroke="#7c8792"
      strokeWidth={3}
    />
    <path d="M -35 -8 H -22 L -10 -3 V 3 L -22 8 H -35 Z" fill="#bcc5cd" />
    <path d="M -10 0 H 0" fill="none" stroke="#171717" strokeWidth={2.5} />
  </g>
)

export default InkTattooMachine
