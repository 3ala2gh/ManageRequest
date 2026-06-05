import { Team } from '../../Types/TeamType';

const TEAM_FALLBACK_COLOR = '#94A3B8';

function hasSvgPath(icon?: string) {
    const trimmed = icon?.trim();
    return !!trimmed && trimmed.includes('M') && trimmed.length > 5;
}

export default function TeamBadge({
    team,
    size,
}: {
    team: Pick<Team, 'color' | 'icon'>;
    size: 'list' | 'chip';
}) {
    const color = team.color || TEAM_FALLBACK_COLOR;
    const iconPath = team.icon?.trim();
    const showIcon = hasSvgPath(iconPath);

    if (!showIcon) {
        return (
            <span
                className={
                    size === 'list'
                        ? 'inline-block h-2.5 w-2.5 rounded-full'
                        : ''
                }
                style={
                    size === 'list'
                        ? { backgroundColor: color }
                        : {
                              display: 'inline-block',
                              width: 10,
                              height: 10,
                              borderRadius: 9999,
                              backgroundColor: color,
                          }
                }
            />
        );
    }

    return (
        <span
            className={
                size === 'list'
                    ? 'inline-flex h-5 w-5 items-center justify-center rounded-full'
                    : ''
            }
            style={
                size === 'list'
                    ? { backgroundColor: `${color}22` }
                    : { display: 'inline-flex', alignItems: 'center' }
            }
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke={color || '#475569'}
                className={size === 'list' ? 'h-3.5 w-3.5' : ''}
                style={size === 'chip' ? { width: 16, height: 16 } : undefined}
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d={iconPath}
                />
            </svg>
        </span>
    );
}

