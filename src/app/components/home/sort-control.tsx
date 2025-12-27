'use client';

import { useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { SortIcon } from '@/app/components/home/icons';
import type { RecipeSort } from '@/types/recipes';

interface SortControlProps {
  value?: RecipeSort;
  className?: string;
  pillsClassName?: string;
  pillClassName?: string;
  pillActiveClassName?: string;
}

const OPTIONS: { label: string; value: RecipeSort }[] = [
  { value: 'recent', label: 'Недавние' },
  { value: 'popular', label: 'Популярные' },
  { value: 'time-asc', label: 'Время ↑' },
  { value: 'time-desc', label: 'Время ↓' },
];

export function SortControl({
  value = 'recent',
  className,
  pillsClassName,
  pillClassName,
  pillActiveClassName,
}: SortControlProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const normalized = value ?? 'recent';

  const handleChange = (next: RecipeSort) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams?.toString());
      
      if (next === 'recent') { params.delete('sort'); }
      else { params.set('sort', next); }
      
      const href = params.size > 0 ? `${pathname}?${params.toString()}` : pathname;
      router.replace(href, { scroll: false });
    });
  };

  const join = (...tokens: Array<string | undefined | false>) => tokens.filter(Boolean).join(' ');

  return (
    <div className={className}>
      <div className={pillsClassName}>
        <SortIcon width={18} height={18} />
        {OPTIONS.map((option) => {
          const active = option.value === normalized;
          const pillClass = join(pillClassName, active && pillActiveClassName);
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => handleChange(option.value)}
              className={pillClass}
              aria-pressed={active}
              disabled={isPending}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
