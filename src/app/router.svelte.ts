import { parseHash, toHash, type Route } from './route';

export const router = $state<{ route: Route }>({ route: parseHash(location.hash) });

addEventListener('hashchange', () => {
  router.route = parseHash(location.hash);
  scrollTo(0, 0);
});

export function go(route: Route) {
  location.hash = toHash(route);
}
