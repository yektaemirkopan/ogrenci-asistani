import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/** Line drawings, 24×24. */
const PATHS = {
  book: 'M12 6.5C10 5 7 4.5 3.5 4.5v13c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-13c-3.5 0-6.5.5-8.5 2zM12 6.5v13',
  math: 'M13 8h6M16 5v6M5 13l5 5M10 13l-5 5',
  leaf: 'M7 17.5C3.5 11 9 5 19.5 4.5 20 14.5 14 20.5 7 17.5zM4.5 20.5c1.5-5 5-8.5 9.5-10.5',
  atom: 'M12 11.2v1.6M3 12a9 3.8 0 1 0 18 0 9 3.8 0 1 0-18 0zM7.5 4.2a9 3.8 60 1 0 9 15.6 9 3.8 60 1 0-9-15.6zM16.5 4.2a9 3.8 120 1 0-9 15.6 9 3.8 120 1 0 9-15.6z',
  flask: 'M9 3.5h6M10 3.5v6L4.8 18a1.7 1.7 0 0 0 1.5 2.5h11.4a1.7 1.7 0 0 0 1.5-2.5L14 9.5v-6M7.5 15h9',
  globe: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c-5 5-5 12 0 17 5-5 5-12 0-17z',
  column: 'M4 9.5l8-5 8 5zM6 9.5v7.5M10 9.5v7.5M14 9.5v7.5M18 9.5v7.5M4 20h16',
  note: 'M5.5 4.5h13a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V6a1.5 1.5 0 0 1 1.5-1.5zM8 9h8M8 12h8M8 15h4',
  calendar: 'M5.5 5.5h13A1.5 1.5 0 0 1 20 7v11.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5V7a1.5 1.5 0 0 1 1.5-1.5zM4 10h16M8 3.5v4M16 3.5v4',
  jar: 'M8 3.5h8v3H8zM8 6.5c-1.5 1-2 2-2 3.5v8.5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10c0-1.5-.5-2.5-2-3.5M10 11.5l4 4M14 11.5l-4 4',
  report: 'M4 4v16h16M8.5 16.5v-5M12.5 16.5v-9M16.5 16.5v-7',
  check: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM8 12.2l2.8 2.8L16 9.5',
  plus: 'M12 5v14M5 12h14',
  down: 'M6 9l6 6 6-6',
  up: 'M6 15l6-6 6 6',
  right: 'M9 6l6 6-6 6',
  play: 'M7.5 4.8v14.4L19.5 12z',
} as const;

export type IconName = keyof typeof PATHS;

type Props = { name: IconName; color: ColorValue; size?: number };

/** Decoration only: the text or label beside it carries the meaning. */
export function Icon({ name, color, size = 24 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={PATHS[name]}
        stroke={color}
        fill={name === 'play' ? color : 'none'}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
