/**
 * Permanent redirects for URLs that moved. The journal lived at /blog until it was renamed to /journal;
 * links already shared (posts, LinkedIn, search results) keep working and keep their ?nota= query.
 */
const MOVED = {
  '/blog': '/journal',
  '/en/blog': '/en/journal',
};

/** New location for an old path (trailing slash ignored), with the query string kept; null if it didn't move. */
function legacyRedirect(pathname, search) {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const target = MOVED[clean];
  return target ? target + (search || '') : null;
}

module.exports = { legacyRedirect };
