import {useColorMode} from '@docusaurus/theme-common';
import Icon from './Icon';

export default function HomeThemeToggle(): JSX.Element {
  const {colorMode, setColorMode} = useColorMode();
  const nextMode = colorMode === 'dark' ? 'light' : 'dark';
  const iconName = colorMode === 'dark' ? 'sun' : 'moon';
  const label = colorMode === 'dark' ? '切换到浅色主题' : '切换到深色主题';

  return (
    <button
      className={`icon-button theme-toggle-button is-${colorMode}`}
      type="button"
      aria-label={label}
      title={label}
      data-home-theme-toggle
      onClick={() => setColorMode(nextMode)}>
      <Icon className="theme-toggle-icon" name={iconName} />
    </button>
  );
}
