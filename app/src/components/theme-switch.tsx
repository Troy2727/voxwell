import { useTheme } from '@/lib/theme';
import './theme-switch.css';

/** The delay and the time of one turn, in seconds, of each swirl behind the switch. */
const SWIRLS = [[0, 25], [0.15, 15.9], [0.53, 26.4], [0.45, 17.8], [1.6, 19.2], [1.6, 29.2], [1.6, 20.2]];

/** A switch between the dark theme and the light one. */
export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  const dark = theme === 'dark';
  return (
    <label className="theme-switch" title={dark ? 'Light mode' : 'Dark mode'}>
      <input type="checkbox" role="switch" aria-label="Light mode" checked={!dark} onChange={() => setTheme(dark ? 'light' : 'dark')} />
      <span className="light" />
      {SWIRLS.map(([delay, turn]) => (
        <span key={turn} className="gradient-layer" style={{ animationDelay: `${delay}s`, animationDuration: `${turn}s` }} />
      ))}
      <span className="gradient-btn">
        <span className="toggle-knob" />
      </span>
      <span className="text-overlay" aria-hidden>
        <span className="toggle-off">DARK</span>
        <span className="toggle-on">LIGHT</span>
      </span>
    </label>
  );
}
