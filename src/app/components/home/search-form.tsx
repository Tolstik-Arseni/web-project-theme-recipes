'use client';

import { useCallback, useEffect, useState, type FormEvent, type ChangeEvent } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { SearchIcon } from '@/app/components/home/icons';
import styles from '@/app/page.module.css';

interface SearchFormProps {
  search?: string;
}

export function SearchForm({ search }: SearchFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(search ?? '');

  useEffect(() => {
    setValue(search ?? '');
  }, [search]);

  const pushQuery = useCallback(
    (nextSearch?: string) => {
      const params = new URLSearchParams(searchParams?.toString());
      if (nextSearch && nextSearch.length > 0) {
        params.set('search', nextSearch);
      } else {
        params.delete('search');
      }

      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    pushQuery(value.trim());
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setValue(nextValue);
    if (nextValue.trim().length === 0 && searchParams?.get('search')) {
      pushQuery(undefined);
    }
  };

  const onClear = () => {
    setValue('');
    pushQuery(undefined);
  };

  return (
    <form className={styles.searchForm} role="search" onSubmit={onSubmit}>
      <SearchIcon className={styles.searchIcon} />
      <input
        type="search"
        placeholder="Поиск по рецептам"
        value={value}
        onChange={onChange}
        className={styles.searchInput}
        autoComplete="off"
      />
      {value.length > 0 ? (
        <button type="button" onClick={onClear} className={styles.searchClear}>
          Очистить
        </button>
      ) : null}
      <button type="submit" className={styles.searchSubmit}>
        Найти
      </button>
    </form>
  );
}
