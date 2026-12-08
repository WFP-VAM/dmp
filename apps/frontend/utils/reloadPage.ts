import { NextRouter } from 'next/router';

/**
 * Reloads the current page by navigating to the current route.
 * This forces a full page reload which refreshes all data and resets React state.
 * router.asPath omits Next's basePath, so it is prefixed back on (needed when the
 * app is served under a sub-path, e.g. GitHub Pages previews at /dmp/pr-N).
 *
 * @param router - Next.js router instance
 */
export const reloadPage = (router: NextRouter): void => {
  // window.location.pathname already includes the basePath
  window.location.href =
    router.asPath.trim() !== ''
      ? `${router.basePath}${router.asPath}`
      : window.location.pathname;
};
