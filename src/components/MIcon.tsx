interface MIconProps {
  name: string;
  size?: number;
  className?: string;
  filled?: boolean;
  weight?: number;
}

/**
 * Google Material Symbols icon wrapper.
 * Use canonical Material Symbol names (e.g. "home", "mail", "chevron_right").
 */
const MIcon = ({ name, size = 20, className = '', filled = false, weight = 400 }: MIconProps) => (
  <span
    className={`material-symbols-outlined inline-flex items-center justify-center select-none ${className}`}
    style={{
      fontSize: `${size}px`,
      width: `${size}px`,
      height: `${size}px`,
      lineHeight: 1,
      fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' ${weight}, 'GRAD' 0, 'opsz' ${size}`,
    }}
    aria-hidden="true"
  >
    {name}
  </span>
);

export default MIcon;