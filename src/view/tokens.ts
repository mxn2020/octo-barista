export function token(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!value) {
    return fallback;
  }
  return value;
}

export function tokenColor(name: string, fallback: number): number {
  const parsed = parseColor(token(name, ""));
  if (parsed === null) {
    return fallback;
  }
  return parsed;
}

function parseColor(value: string): number | null {
  if (!value) {
    return null;
  }
  if (value.startsWith("#")) {
    return hexOrNull(value.slice(1));
  }
  const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) {
    return null;
  }
  const red = Number(match[1]);
  const green = Number(match[2]);
  const blue = Number(match[3]);
  if (!Number.isFinite(red) || !Number.isFinite(green) || !Number.isFinite(blue)) {
    return null;
  }
  return (red << 16) + (green << 8) + blue;
}

function hexOrNull(value: string): number | null {
  const parsed = Number.parseInt(value, 16);
  if (Number.isNaN(parsed)) {
    return null;
  }
  return parsed;
}
