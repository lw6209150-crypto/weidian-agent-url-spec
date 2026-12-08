import fs from 'node:fs';

const spec = JSON.parse(fs.readFileSync(new URL('./agents.json', import.meta.url), 'utf8'));

const ID_SLOT = 'WEIDIAN_ITEM_ID';
const SOURCE_SLOT = 'WEIDIAN_SOURCE_URL';
const ENCODED_SOURCE_SLOT = 'ENCODED_SOURCE_URL';

export const DIRECT_AGENTS = Object.freeze(spec.directAgents);
export const PASTE_AGENTS = Object.freeze(spec.pasteAgents);
export const ALL_AGENTS = Object.freeze([...spec.directAgents, ...spec.pasteAgents]);
export const AGENTS_BY_KEY = Object.freeze(
  Object.fromEntries(ALL_AGENTS.map((a) => [a.key, a])),
);

export function isValidWeidianId(value) {
  return /^[1-9]\d{5,19}$/.test(String(value ?? ''));
}

export function buildWeidianUrl(id) {
  return isValidWeidianId(id) ? `https://weidian.com/item.html?itemID=${id}` : null;
}

export function buildAgentUrl(agentKey, id) {
  const agent = AGENTS_BY_KEY[agentKey];
  if (!agent?.template || !isValidWeidianId(id)) return null;
  const encoded = encodeURIComponent(buildWeidianUrl(id));
  return agent.template
    .replace(ID_SLOT, id)
    .replace(SOURCE_SLOT, encoded)
    .replace(ENCODED_SOURCE_SLOT, encodeURIComponent(encoded));
}

function parseHttpUrl(raw) {
  if (!raw) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return /^https?:$/.test(url.protocol) && !url.username && !url.password && !url.port ? url : null;
  } catch {
    return null;
  }
}

function readWeidianUrl(url) {
  if (!url) return null;
  if (!(url.hostname === 'weidian.com' || url.hostname.endsWith('.weidian.com'))) return null;
  if (url.pathname !== '/item.html') return null;
  const ids = [...url.searchParams].filter(([k]) => k.toLowerCase() === 'itemid');
  return ids.length === 1 && isValidWeidianId(ids[0][1]) ? ids[0][1] : null;
}

function routeParts(url, isHashRoute) {
  const parts = isHashRoute ? url.hash.slice(1).split('?') : [];
  return {
    path: (isHashRoute ? parts[0] : url.pathname).replace(/\/$/, ''),
    params: isHashRoute ? new URLSearchParams(parts[1]) : url.searchParams,
  };
}

function readRoute(url, expected) {
  const isHashRoute = expected.hash.startsWith('#/');
  if (isHashRoute && (url.pathname !== expected.pathname || !url.hash.startsWith('#/'))) return null;
  const route = routeParts(expected, isHashRoute);
  const actual = routeParts(url, isHashRoute);
  const [prefix, suffix] = route.path.split(ID_SLOT);
  let id = null;

  if (suffix !== undefined) {
    id = actual.path.slice(prefix.length, suffix ? -suffix.length : undefined);
    if (!isValidWeidianId(id) || actual.path.toLowerCase() !== (prefix + id + suffix).toLowerCase()) return null;
  } else if (actual.path !== route.path) {
    return null;
  }

  for (const [key, value] of route.params) {
    const values = actual.params.getAll(key);
    if (values.length !== 1) return null;
    let [found] = values;
    if (value === ID_SLOT) {
      id = found;
    } else if (value === SOURCE_SLOT || value === ENCODED_SOURCE_SLOT) {
      if (value === ENCODED_SOURCE_SLOT) {
        try {
          found = decodeURIComponent(found);
        } catch {
          return null;
        }
      }
      id = readWeidianUrl(parseHttpUrl(found));
    } else if (value.toLowerCase() !== found.toLowerCase()) {
      return null;
    }
  }
  return isValidWeidianId(id) ? id : null;
}

const hostKey = (u) => u.hostname.replace(/^www\./, '');
const compiledRoutes = ALL_AGENTS
  .filter((a) => a.template)
  .flatMap((a) => [a.template, ...(a.aliases || [])].map((r) => new URL(r)));

export function extractWeidianId(input) {
  const raw = typeof input === 'string' ? input.trim() : '';
  if (isValidWeidianId(raw)) return raw;
  if (!raw || raw.length > 2400) return null;
  const url = parseHttpUrl(raw);
  if (!url) return null;
  const direct = readWeidianUrl(url);
  if (direct) return direct;
  for (const route of compiledRoutes) {
    if (hostKey(url) === hostKey(route)) {
      const id = readRoute(url, route);
      if (id) return id;
    }
  }
  return null;
}

export function convertToAllAgents(input) {
  const id = extractWeidianId(input);
  if (!id) return null;
  const weidian = buildWeidianUrl(id);
  const links = Object.fromEntries(
    DIRECT_AGENTS.map((a) => [a.key, buildAgentUrl(a.key, id)]),
  );
  return { id, weidian, links };
}
