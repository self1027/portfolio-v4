import { icons, type Drawing, type IconId } from '../data/icons';

/** One frame and one drawing style for every tool and concept. The drawings live in data/icons.ts. */
export const StackIcon = ({ logo, icon }: { logo?: string; icon?: IconId }) => {
  const { tint, line, dots }: Drawing = icons[icon ?? logo as IconId];
  return (
    <span className="tool-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" width={24} height={24}>
        <path className="tool-icon-tint" d={tint} />
        <path className="tool-icon-line" d={line} />
        {dots?.map(([x, y, r = 1.1]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={r} />)}
      </svg>
    </span>
  );
};
