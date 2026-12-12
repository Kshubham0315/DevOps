/**
 * Case-insensitive substring matcher across an array of candidate strings.
 */
export function matchesQuery(query, fields) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return fields.some((field) => {
    if (Array.isArray(field)) {
      return field.some((item) => String(item).toLowerCase().includes(normalized));
    }
    return String(field ?? '').toLowerCase().includes(normalized);
  });
}

/**
 * Format ISO date string (YYYY-MM-DD) into a readable label.
 */
export function formatDateLabel(isoDate) {
  if (!isoDate) return 'TBD';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Validate that an external URL uses a safe http/https protocol.
 * Returns the validated URL string or null if invalid/unsafe.
 */
export function getSafeExternalUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

