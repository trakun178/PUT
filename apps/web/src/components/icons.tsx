import type { SVGProps } from 'react';

function base(props: SVGProps<SVGSVGElement>): SVGProps<SVGSVGElement> {
  return {
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    ...props,
  };
}

export function IconBook(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M12 6c-2-1.6-4.6-2.2-8-2.2v14c3.4 0 6 .6 8 2.2 2-1.6 4.6-2.2 8-2.2v-14c-3.4 0-6 .6-8 2.2z" />
      <path d="M12 6v14" />
    </svg>
  );
}
export function IconLibrary(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <rect x="4" y="3.5" width="3.2" height="17" rx="1" />
      <rect x="9.2" y="3.5" width="3.2" height="17" rx="1" />
      <path d="M15.4 5l3.2-.8 2.6 15.6-3.2.8z" />
    </svg>
  );
}
export function IconCap(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M2.5 9L12 5l9.5 4L12 13z" />
      <path d="M6.5 11v4.2c0 1.5 2.5 2.8 5.5 2.8s5.5-1.3 5.5-2.8V11" />
      <path d="M21.5 9v5.5" />
    </svg>
  );
}
export function IconPlan(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
      <path d="M8 9l2.2 2.2L15.5 6.5" />
      <path d="M8 15h8" />
    </svg>
  );
}
export function IconVideo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <rect x="2.5" y="5" width="19" height="14" rx="3" />
      <path d="M10 9.2l5 2.8-5 2.8z" />
    </svg>
  );
}
export function IconWork(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="7.5" width="18" height="12.5" rx="2.5" />
      <path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5" />
      <path d="M3 12.5h18" />
    </svg>
  );
}
export function IconPrayer(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M12 3c2.2 3 4 4.6 4 7a4 4 0 0 1-8 0c0-2.4 1.8-4 4-7z" />
      <path d="M10 17h4v4h-4z" />
    </svg>
  );
}
export function IconChevron(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

export function IconChurch(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M12 3v4" />
      <path d="M10 5h4" />
      <path d="M12 7l6 4v10H6V11z" />
      <path d="M10 21v-5a2 2 0 0 1 4 0v5" />
    </svg>
  );
}
