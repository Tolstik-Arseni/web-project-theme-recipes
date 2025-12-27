"use client";

import type { InputHTMLAttributes } from 'react';
import styles from '../auth.module.css';

interface AuthInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function AuthInput({ label, value, onChange, name, type = 'text', autoComplete, ...rest }: AuthInputProps) {
  return (
    <div className={styles.inputGroup}>
      <label className={styles.label} htmlFor={name}>{label}</label>
      <input
        {...rest}
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={styles.input}
      />
    </div>
  );
}
