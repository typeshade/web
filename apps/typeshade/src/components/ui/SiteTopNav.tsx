import { TopNav, TopNavHeading, TopNavItem } from '@astryxdesign/core/TopNav';
import type { ReactNode } from 'react';

interface Item {
  href: string;
  label: string;
  selected: boolean;
}

interface Props {
  home: string;
  logo: string;
  label: string;
  items: readonly Item[];
  endContent?: ReactNode;
}

export function SiteTopNav({ home, logo, label, items, endContent }: Props) {
  return (
    <TopNav
      label={label}
      heading={
        <TopNavHeading
          heading="TypeShade"
          headingHref={home}
          logo={<img src={logo} alt="" width={28} height={28} />}
        />
      }
      startContent={
        <span className="site-nav-items">
          {items.map((item) => (
            <TopNavItem
              key={item.href}
              href={item.href}
              label={item.label}
              isSelected={item.selected}
            />
          ))}
        </span>
      }
      endContent={endContent}
    />
  );
}
