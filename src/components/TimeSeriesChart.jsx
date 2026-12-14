import React from 'react';

export function TimeSeriesChart({
  title,
  caption,
  data,
  valueKey,
  labelKey = 'label',
  color = 'var(--color-purple-600)',
  formatValue = (v) => String(v),
}) {
  if (!data || data.length === 0) {
    return (
      <div className="obs-kv">
        <span className="obs-kv__label">{title}</span>
        <span className="obs-kv__value">No datapoints recorded in this window yet.</span>
      </div>
    );
  }

  const width = 640;
  const height = 180;
  const padX = 16;
  const padY = 16;
  const maxVal = Math.max(...data.map((d) => Number(d[valueKey]) || 0), 0.000001);
  const barSlot = (width - padX * 2) / data.length;
  const barWidth = Math.max(4, Math.min(28, barSlot * 0.72));

  return (
    <figure className="obs-chart-figure">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="obs-chart-svg"
        role="img"
        aria-label={title}
      >
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="var(--color-border-strong)"
          strokeWidth="1"
        />
        {data.map((item, idx) => {
          const raw = Number(item[valueKey]) || 0;
          const usableHeight = height - padY * 2;
          const barHeight = Math.max(raw > 0 ? 3 : 0, (raw / maxVal) * usableHeight);
          const x = padX + idx * barSlot + (barSlot - barWidth) / 2;
          const y = height - padY - barHeight;
          return (
            <g key={item[labelKey] || idx}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="3"
                fill={color}
                opacity="0.9"
              >
                <title>{`${item[labelKey]}: ${formatValue(raw)}`}</title>
              </rect>
            </g>
          );
        })}
      </svg>
      <figcaption className="obs-chart-caption">
        {caption} (Peak: {formatValue(maxVal)})
      </figcaption>
    </figure>
  );
}
