import * as React from 'react'
const Arrow = React.forwardRef<SVGSVGElement, React.SVGProps<SVGSVGElement>>(
  (props, ref) => (
    <svg
      width="24"
      height="12"
      viewBox="0 0 24 12"
      fill="none"
      ref={ref}
      {...props}
    >
      <rect width="24" height="2" fill="white" />
      <path
        d="M0 1 L12 9 L24 1"
        fill="white"
        stroke="#e2e8f0"
        strokeWidth="1.3"
      />
    </svg>
  )
)
Arrow.displayName = 'Arrow'
export { Arrow }

