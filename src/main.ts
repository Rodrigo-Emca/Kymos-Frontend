import './styles/tokens.css';
import './styles/base.css';
import './styles/title-screen.css';
import { KymosTitleScene } from './scenes/title';
import { initTitleMenu } from './ui/title-menu/title-menu.controller';

function bootstrap(): void {
  const canvas = document.getElementById('title-scene-canvas');
  if (canvas instanceof HTMLCanvasElement) {
    const scene = new KymosTitleScene(canvas);
    scene.start();
  }

  initTitleMenu();
}

bootstrap();
