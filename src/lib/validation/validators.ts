export const isEmail = (value: string): boolean => /.+@.+\..+/.test(value);

export const isStrongPassword = (value: string): boolean => value.length >= 8;

export const isNonEmpty = (value: string): boolean => value.trim().length > 0;