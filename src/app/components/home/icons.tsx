import Image from 'next/image';
import styles from "@/app/page.module.css";
import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { className?: string; size?: number };

export function SearchIcon({ className, size = 20 }: IconProps) {
  return (
    <Image
      src="/assets/SearchIcon.svg"
      alt="search"
      width={size}
      height={size}
      className={className}
      priority={false}
    />
  );
}

export function FilterIcon({ className, size = 20 }: IconProps) {
  return (
    <Image
      src="/assets/FilterIcon.svg"
      alt="filter"
      width={size}
      height={size}
      className={className}
      priority={false}
    />
  );
}

export function SortIcon({ className, size = 16 }: IconProps) {
  return (
    <Image
      src="/assets/SortIcon.svg"
      alt="sort"
      width={size}
      height={size}
      className={className}
      priority={false}
    />
  );
}

export function ClockIcon({ className }: IconProps) {
  return (
    <div className={`${styles.iconWrapper}`}> 
      <Image
        src="/assets/ClockIcon.svg"
        alt="clock"
        fill={true} // изображение заполнит родительский контейнер
        className={className}
        priority={false}
      />
    </div>
  );
}

export function UserIcon({ className, size = 20 }: IconProps) {
  return (
    <div className={`${styles.iconWrapperUser}`}> 
      <Image
        src="/assets/UserIcon.svg"
        alt="clock"
        fill={true} // изображение заполнит родительский контейнер
        className={className}
        priority={false}
      />
    </div>
  );
}

export function LogoIcon({ className, size = 32 }: IconProps) {
  return (
    <Image
      src="/nav-icons/LogoIcon.svg"
      alt="create"
      width={size}
      height={size}
      className={className}
      priority={false}
    />
  );
}

export function HomeIcon({ className, size = 32 }: IconProps) {
  return (
    <Image
      src="/nav-icons/HomeIcon.svg"
      alt="home"
      width={size}
      height={size}
      className={className}
      priority={false}
    />
  );
}

export function FavIcon({ className, size = 32 }: IconProps) {
  return (
    <Image
      src="/nav-icons/FavoriteIcon.svg"
      alt="favorite"
      width={size}
      height={size}
      className={className}
      priority={false}
    />
  );
}

export function PlusIcon({ className, size = 28 }: IconProps) {
  return (
    <Image
      src="/nav-icons/CreateIcon.svg"
      alt="create"
      width={size}
      height={size}
      className={className}
      priority={false}
    />
  );
}

export function AdminPlusIcon({ className, size = 28 }: IconProps) {
  return (
    <Image
      src="/nav-icons/AdminPlusIcon.svg"
      alt="create"
      width={size}
      height={size}
      className={className}
      priority={false}
    />
  );
}

export function ArrowIcon({ className, size = 28 }: IconProps) {
  return (
    <Image
      src="/auth/arrow.svg"
      alt="arrow"
      width={size}
      height={size - 6}
      // fill={true} // изображение заполнит родительский контейнер
      priority={false}
    />
  );
}

export function NotFoundIcon({ className, size = 500 }: IconProps) {
  return (
    <Image
      src="/for-not-found.svg"
      alt="not-found-image"
      width={size}
      height={size - 6}
      // fill={true} // изображение заполнит родительский контейнер
      priority={false}
    />
  );
}