export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '—';
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

export function formatShortTime(isoOrText: string): string {
  if (!isoOrText) return '';
  if (!isoOrText.includes('T')) return isoOrText;
  const d = new Date(isoOrText);
  if (Number.isNaN(d.getTime())) return isoOrText;
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(isoOrText: string): string {
  if (!isoOrText) return '';
  const d = new Date(isoOrText);
  if (Number.isNaN(d.getTime())) return isoOrText;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateOnly(isoOrText: string): string {
  if (!isoOrText) return '';
  const d = new Date(isoOrText);
  if (Number.isNaN(d.getTime())) return isoOrText;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** Generates a crisp SVG data URI thumbnail for mobile phones / accessories so product visuals never break */
export function makeDeviceSvg(title: string, subtitle: string, accent = '#1e40af'): string {
  const safeTitle = title.replace(/[<>&"']/g, '').slice(0, 18);
  const safeSub = subtitle.replace(/[<>&"']/g, '').slice(0, 16);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0.04"/>
      </linearGradient>
    </defs>
    <rect width="160" height="160" rx="14" fill="url(#g)"/>
    <rect x="48" y="18" width="64" height="114" rx="11" fill="#0f172a" stroke="${accent}" stroke-width="2.5"/>
    <rect x="53" y="25" width="54" height="96" rx="7" fill="#1e293b"/>
    <circle cx="80" cy="22" r="2" fill="#64748b"/>
    <rect x="61" y="34" width="22" height="22" rx="5" fill="${accent}" fill-opacity="0.85"/>
    <circle cx="68" cy="41" r="3" fill="#e2e8f0"/>
    <circle cx="77" cy="41" r="3" fill="#e2e8f0"/>
    <circle cx="68" cy="50" r="3" fill="#94a3b8"/>
    <text x="80" y="143" text-anchor="middle" font-family="Segoe UI, Inter, sans-serif" font-size="9.5" font-weight="600" fill="#334155">${safeTitle}</text>
    <text x="80" y="154" text-anchor="middle" font-family="Segoe UI, Inter, sans-serif" font-size="8" fill="#64748b">${safeSub}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function makeAccessorySvg(title: string, category: string, accent = '#0f4c81'): string {
  const safeTitle = title.replace(/[<>&"']/g, '').slice(0, 18);
  const safeCat = category.replace(/[<>&"']/g, '').slice(0, 18);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <rect width="160" height="160" rx="14" fill="${accent}" fill-opacity="0.08"/>
    <circle cx="80" cy="68" r="34" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-width="2"/>
    <rect x="66" y="54" width="28" height="28" rx="6" fill="${accent}"/>
    <text x="80" y="128" text-anchor="middle" font-family="Segoe UI, Inter, sans-serif" font-size="9.5" font-weight="600" fill="#334155">${safeTitle}</text>
    <text x="80" y="141" text-anchor="middle" font-family="Segoe UI, Inter, sans-serif" font-size="8" fill="#64748b">${safeCat}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function exportToCSV<T extends object>(
  filename: string,
  rows: T[],
  columns?: { key: keyof T; label: string }[]
): void {
  if (!rows.length) return;
  const cols =
    columns ??
    Object.keys(rows[0]).map((k) => ({
      key: k as keyof T,
      label: k,
    }));

  const escape = (val: unknown): string => {
    const str = Array.isArray(val)
      ? val.join('; ')
      : val === null || val === undefined
        ? ''
        : typeof val === 'object'
          ? JSON.stringify(val)
          : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };

  const header = cols.map((c) => escape(c.label)).join(',');
  const body = rows.map((row) => cols.map((c) => escape(row[c.key])).join(',')).join('\n');
  const blob = new Blob([header + '\n' + body], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseCSVText(text: string): Record<string, string>[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const splitRow = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };
  const headers = splitRow(lines[0]);
  return lines.slice(1).map((line) => {
    const values = splitRow(line);
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = values[idx] ?? '';
    });
    return obj;
  });
}
