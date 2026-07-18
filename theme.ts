export const pmTheme = {
  colors: {
    evergreen: '#173D33',
    evergreenDeep: '#102F28',
    evergreenSoft: '#28594B',
    rose: '#A84C3A',
    roseWarm: '#E8B9A5',
    cream: '#F5F3EC',
    paper: '#FFFFFF',
    mist: '#E6EDE8',
    river: '#244D58',
    text: '#173D33',
    muted: '#66756F',
    line: '#D7E0DC',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 20,
    xl: 32,
    xxl: 48,
    section: 72,
  },
  radius: {
    control: 12,
    card: 20,
    feature: 28,
    pill: 999,
  },
} as const;

export type PortlandMovesTheme = typeof pmTheme;
