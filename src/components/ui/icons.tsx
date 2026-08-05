import * as React from "react";

export type IconProps = React.SVGAttributes<SVGSVGElement>;

function base(paths: React.ReactNode) {
  return function Icon(props: IconProps) {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...props}
      >
        {paths}
      </svg>
    );
  };
}

export const IconDashboard = base(
  <>
    <rect x="3" y="3" width="7" height="9" rx="1" />
    <rect x="14" y="3" width="7" height="5" rx="1" />
    <rect x="14" y="12" width="7" height="9" rx="1" />
    <rect x="3" y="16" width="7" height="5" rx="1" />
  </>,
);
export const IconExam = base(
  <>
    <path d="M9 2h6a1 1 0 011 1v18l-4-2-4 2V3a1 1 0 011-1z" />
  </>,
);
export const IconPlan = base(
  <>
    <rect x="3" y="4" width="18" height="17" rx="2" />
    <path d="M3 9h18M8 2v4M16 2v4" />
  </>,
);
export const IconTimer = base(
  <>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l3 2M9 2h6" />
  </>,
);
export const IconReview = base(
  <>
    <path d="M3 12a9 9 0 109-9M3 3v6h6" />
  </>,
);
export const IconQuestion = base(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9a2.5 2.5 0 015 0c0 1.5-2.5 2-2.5 3.5M12 17h.01" />
  </>,
);
export const IconSimulado = base(
  <>
    <path d="M4 4h16v16H4z" />
    <path d="M8 9h8M8 13h5" />
  </>,
);
export const IconFlashcard = base(
  <>
    <rect x="3" y="6" width="14" height="14" rx="2" />
    <path d="M7 2h14v14" />
  </>,
);
export const IconTrail = base(
  <>
    <circle cx="6" cy="19" r="2" />
    <circle cx="18" cy="5" r="2" />
    <path d="M6 17V9a4 4 0 014-4h4" />
  </>,
);
export const IconAi = base(
  <>
    <rect x="4" y="8" width="16" height="12" rx="2" />
    <path d="M12 8V4M9 4h6M9 14h.01M15 14h.01" />
  </>,
);
export const IconCommunity = base(
  <>
    <circle cx="8" cy="8" r="3" />
    <circle cx="17" cy="9" r="2.5" />
    <path d="M2 20c0-3 2.7-5 6-5s6 2 6 5M15.5 20c0-2.2-1.4-4-3.5-4.7" />
  </>,
);
export const IconChart = base(
  <>
    <path d="M4 20V10M12 20V4M20 20v-7" />
  </>,
);
export const IconSettings = base(
  <>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1-1.6 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" />
  </>,
);
export const IconMenu = base(<path d="M3 6h18M3 12h18M3 18h18" />);
export const IconClose = base(<path d="M18 6L6 18M6 6l12 12" />);
export const IconBell = base(
  <>
    <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.7 21a2 2 0 01-3.4 0" />
  </>,
);
export const IconLogout = base(
  <>
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
    <path d="M16 17l5-5-5-5M21 12H9" />
  </>,
);
export const IconTrophy = base(
  <>
    <path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 01-10 0V4z" />
    <path d="M7 5H4a3 3 0 003 3M17 5h3a3 3 0 01-3 3" />
  </>,
);
export const IconTarget = base(
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1" />
  </>,
);
export const IconPlus = base(<path d="M12 5v14M5 12h14" />);
export const IconTrash = base(
  <>
    <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0-1 14a2 2 0 01-2 2H7a2 2 0 01-2-2L4 6h16z" />
  </>,
);
export const IconEdit = base(
  <path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z" />,
);
export const IconCheck = base(<path d="M20 6L9 17l-5-5" />);
export const IconArrowRight = base(<path d="M5 12h14M13 5l7 7-7 7" />);
export const IconStar = base(
  <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.2-6.2 3.2 1.2-6.9-5-4.9 6.9-1L12 2z" />,
);
