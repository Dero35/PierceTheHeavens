import type { ReactNode, SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement>;

/** Base for all outline icons (24×24, stroke = currentColor). Default size: h-6 w-6. */
function Icon({ children, className = "h-6 w-6", strokeWidth = 1.5, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}

export const CalendarIcon = (props: IconProps) => (
  <Icon {...props}>
    <rect x={3.75} y={5.25} width={16.5} height={15} rx={2} ry={2} />
    <path d="M3.75 9.75h16.5M8.25 2.25v3M15.75 2.25v3" />
  </Icon>
);

export const HistoryIcon = (props: IconProps) => (
  <Icon {...props}>
    <circle cx={12} cy={12} r={7.5} />
    <path d="M12 8.25v4.5l2.25 1.35" />
  </Icon>
);

export const VaultIcon = (props: IconProps) => (
  <Icon {...props}>
    <circle cx={11} cy={11} r={5.25} />
    <path d="m15 15 3 3" />
  </Icon>
);

export const LogoutIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </Icon>
);

export const CloseIcon = (props: IconProps) => (
  <Icon strokeWidth={2} {...props}>
    <path d="M6 18L18 6M6 6l12 12" />
  </Icon>
);

export const CheckCircleIcon = (props: IconProps) => (
  <Icon {...props}>
    <circle cx={12} cy={12} r={9} />
    <path d="m8.5 12.5 2.5 2.5 4.5-5" />
  </Icon>
);

export const AlertCircleIcon = (props: IconProps) => (
  <Icon {...props}>
    <circle cx={12} cy={12} r={9} />
    <path d="M12 7.5v5.25M12 16.25v.01" />
  </Icon>
);

export const InfoCircleIcon = (props: IconProps) => (
  <Icon {...props}>
    <circle cx={12} cy={12} r={9} />
    <path d="M12 11v5.25M12 7.75v.01" />
  </Icon>
);
