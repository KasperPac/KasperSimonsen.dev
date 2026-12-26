/** localStorage key for the visitor's choice. */
export const THEME_KEY = "office-theme";

/**
 * Runs in the page head before first paint (layout.tsx), so the theme is on <html> before anything is drawn.
 * It acts only on /office, and there it always sets dark: a visit starts in the dark and the office's light comes on
 * once the visitor is inside (light/lightState.ts). Elsewhere nothing is set and the pages stay dark.
 * Lives apart from themeState.ts because the server layout imports it, and themeState uses a React hook.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var p=location.pathname;if(p!=="/office"&&p!=="/office/")return;document.documentElement.dataset.theme="dark"}catch(e){}})()`;
