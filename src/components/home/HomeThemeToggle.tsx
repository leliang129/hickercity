import {useColorMode} from '@docusaurus/theme-common';
import Icon from './Icon';

export default function HomeThemeToggle(): JSX.Element {
  const {colorMode, setColorMode} = useColorMode();
  const nextMode = colorMode === 'dark' ? 'light' : 'dark';

  return (
    <button
      className="icon-button"
      type="button"
      aria-label="切换主题"
      data-home-theme-toggle
      onClick={() => setColorMode(nextMode)}>
      <Icon name="moon" />
    </button>
  );
}
