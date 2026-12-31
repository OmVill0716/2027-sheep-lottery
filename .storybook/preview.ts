import type { Preview } from '@storybook/react-vite';
import '../src/styles/app.css';
import '../src/stories/storybook.css';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    options: {
      storySort: { order: ['Review', 'Screens', 'Parts'] },
    },
    controls: { expanded: true },
    viewport: {
      options: {
        smartphone: {
          name: 'スマートフォン幅 (390×844)',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
        smallSmartphone: {
          name: '小さいスマートフォン幅 (360×640)',
          styles: { width: '360px', height: '640px' },
          type: 'mobile',
        },
        tablet: {
          name: 'タブレット幅 (768×1024)',
          styles: { width: '768px', height: '1024px' },
          type: 'tablet',
        },
        pc: {
          name: 'PC幅 (1280×800)',
          styles: { width: '1280px', height: '800px' },
          type: 'desktop',
        },
      },
    },
  },
};

export default preview;
