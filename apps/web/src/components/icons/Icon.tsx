import type { SVGProps } from 'react';
import { kidsIcons } from './kids-icons';
import type { IconComponent } from './types';
import { uiIcons } from './ui-icons';

export type UiIconName = keyof typeof uiIcons;
export type KidsIconName = keyof typeof kidsIcons;
export type IconName = UiIconName | KidsIconName;

export const uiIconNames = Object.keys(uiIcons) as UiIconName[];
export const kidsIconNames = Object.keys(kidsIcons) as KidsIconName[];

const icons: Record<IconName, IconComponent> = { ...uiIcons, ...kidsIcons };

type IconProps = Omit<SVGProps<SVGSVGElement>, 'name'> & {
  name: IconName;
  /** Width and height in px. */
  size?: number;
  /** Only for an icon that stands alone. Without it, screen readers skip the icon. */
  label?: string;
};

export function Icon({ name, size = 24, label, ...props }: IconProps) {
  const Glyph = icons[name];
  return (
    <Glyph
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...props}
    />
  );
}
