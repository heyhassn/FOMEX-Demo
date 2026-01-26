import React from "react"

export function CustomPlayIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g clipPath="url(#clip0_custom_play)">
        <g clipPath="url(#clip1_custom_play)">
          <path
            d="M20.25 9.83494C21.9167 10.7972 21.9167 13.2028 20.25 14.1651L9.75 20.2272C8.08333 21.1895 6 19.9867 6 18.0622L6 5.93782C6 4.01332 8.08333 2.81051 9.75 3.77276L20.25 9.83494Z"
            fill="currentColor"
          />
        </g>
      </g>
      <defs>
        <clipPath id="clip0_custom_play">
          <rect width="24" height="24" fill="white" />
        </clipPath>
        <clipPath id="clip1_custom_play">
          <rect width="24" height="24" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}
