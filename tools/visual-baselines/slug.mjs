/**
 * The file name a route's screenshot is saved under, shared by capture.mjs (which writes it) and
 * index.mjs (which turns it back into the route for a set's gallery, #2345).
 */

/** A file name that is stable, readable and safe, derived from the route it captures. */
export const slugFor = (route) =>
  route
    .replace(/^\//, '')
    .replace(/[?&=]/g, '__')
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120) || 'root';

/**
 * Whether `--only`'s parts pick this route. A part matches the route **whole**, or the route's file name
 * exactly, or - when it ends with `*` - every route that begins with what comes before the `*`.
 *
 * It used to match a part found anywhere in the route, and that is how `--only /map` captured all 734
 * pages instead of one: `/map` is inside every map's own address. Whole by default, `*` where a prefix is
 * what you meant (#3927), the same fault as #3802's `tamu-js-2026` - a name that matches more than the
 * person typing it meant.
 *
 * The file name is what a page's "pick" gives (#2841), because a builder destination's route carries `?`,
 * `&` and `=`, which start-capture.ps1's -Only does not accept.
 */
export const matchesOnly = (route, parts) =>
  parts.some((part) =>
    part.endsWith('*') ? route.startsWith(part.slice(0, -1)) : route === part || slugFor(route) === part
  );
