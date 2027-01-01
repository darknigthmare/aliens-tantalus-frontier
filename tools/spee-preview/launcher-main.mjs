// Let Vite package the same approved illustrations when building the standalone preview.
document.querySelector('#launch-tantalus [data-scene]').dataset.scene =
 new URL('../../assets/openai/ui/title/tantalus-frontier-title-background-v61.png',import.meta.url).href;
document.querySelector('#launch-uscm [data-scene]').dataset.scene =
 new URL('../../assets/openai/mission/insertion/tantalus-dropship-approach-v62.png',import.meta.url).href;
import('../../src/game-launcher.js');
