export function validateName(name: string) { return name.trim().length >= 2; }

export function normalize(name: string) {
    const result = name.trim().toLowerCase();
    if (result.length === 0) { return ""; }

	return result.charAt(0).toUpperCase() + result.slice(1);
}