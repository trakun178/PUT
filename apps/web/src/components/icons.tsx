import type { SVGProps, ComponentType } from 'react';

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

export function IconHome(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M3 11l9-8 9 8" />
      <path d="M5 10v10h14V10" />
    </svg>
  );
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
export function IconSearch(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <circle cx="11" cy="11" r="7" />
      <path d="M16.5 16.5L21 21" />
    </svg>
  );
}
export function IconProfile(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" />
    </svg>
  );
}
export function IconPin(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z" />
      <circle cx="12" cy="11" r="2.2" />
    </svg>
  );
}
export function IconFeed(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8" />
      <path d="M8 12h8" />
      <path d="M8 16h5" />
    </svg>
  );
}
export function IconMessenger(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M4 6h16v10H9l-5 4z" />
    </svg>
  );
}
export function IconFriends(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <circle cx="9" cy="8" r="3.2" />
      <circle cx="16.5" cy="9.5" r="2.6" />
      <path d="M3.5 19c1-2.8 3-4 5.5-4s4.5 1.2 5.5 4" />
      <path d="M15 15.4c2.2.2 3.9 1.3 4.8 3.6" />
    </svg>
  );
}
export function IconCommunities(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="7" r="2.6" />
      <circle cx="6.5" cy="15" r="2.6" />
      <circle cx="17.5" cy="15" r="2.6" />
      <path d="M10.5 9.2l-2.5 3.6M13.5 9.2l2.5 3.6M9.1 15h5.8" />
    </svg>
  );
}
export function IconPhotos(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="M4 17l5-4 4 3 3-2 4 3" />
    </svg>
  );
}
export function IconMusic(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M9 18V6l8-2v12" />
      <circle cx="7" cy="18" r="2.2" />
      <circle cx="15" cy="16" r="2.2" />
    </svg>
  );
}
export function IconClips(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M10.5 9.5l4 2.5-4 2.5z" />
    </svg>
  );
}
export function IconMarket(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M6 8h12l1 12H5z" />
      <path d="M9 8a3 3 0 0 1 6 0" />
    </svg>
  );
}
export function IconSettings(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" />
    </svg>
  );
}
export function IconDonate(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M12 20s-7-4.5-9-9c-1.5-3.5 1-7 4.5-7 2 0 3.5 1 4.5 2.5C13 5 14.5 4 16.5 4 20 4 22.5 7.5 21 11c-2 4.5-9 9-9 9z" />
    </svg>
  );
}
export function IconLogout(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M9 4H5v16h4" />
      <path d="M14 8l4 4-4 4" />
      <path d="M18 12H9" />
    </svg>
  );
}

export function IconInfo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 10.5V16" />
      <path d="M12 7.5h.01" />
    </svg>
  );
}

/**
 * Реестр значков разделов: единственное место, где разделу назначается значок.
 * Перерисовать значок или поменять привязку — правим только этот файл (ADR:
 * значки как код-ассеты, редактируются централизованно).
 */
export type SectionIconKey =
  | 'home'
  | 'bible'
  | 'plans'
  | 'search'
  | 'profile'
  | 'churches'
  | 'prayer'
  | 'books'
  | 'lessons'
  | 'work'
  | 'feed'
  | 'messenger'
  | 'friends'
  | 'communities'
  | 'photos'
  | 'music'
  | 'video'
  | 'clips'
  | 'market'
  | 'settings'
  | 'donate'
  | 'logout';

export const SECTION_ICONS: Record<SectionIconKey, ComponentType<SVGProps<SVGSVGElement>>> = {
  home: IconHome,
  bible: IconBook,
  plans: IconPlan,
  search: IconSearch,
  profile: IconProfile,
  churches: IconChurch,
  prayer: IconPrayer,
  books: IconLibrary,
  lessons: IconCap,
  work: IconWork,
  feed: IconFeed,
  messenger: IconMessenger,
  friends: IconFriends,
  communities: IconCommunities,
  photos: IconPhotos,
  music: IconMusic,
  video: IconVideo,
  clips: IconClips,
  market: IconMarket,
  settings: IconSettings,
  donate: IconDonate,
  logout: IconLogout,
};
