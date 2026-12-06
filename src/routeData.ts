import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import type { StarlightRouteData } from '@astrojs/starlight/route-data';

type Entry = StarlightRouteData['sidebar'][number];
type Link = Extract<Entry, { type: 'link' }>;

// A group with jump links is one reference page: its first link (the page itself) is labelled "Overview" in the menu
// but is the page "<group label>" for prev/next.
const flatten = (entries: Entry[]): Link[] =>
	entries.flatMap((entry) => {
		if (entry.type !== 'group') return [entry];
		const links = flatten(entry.entries);
		const hasJumpLinks = links.some((link) => link.href.includes('#'));
		return hasJumpLinks ? links.map((link) => (link.href.includes('#') ? link : { ...link, label: entry.label })) : links;
	});

// The reference sidebar has jump links to headings ("#..."). Starlight builds the prev/next links at the foot of a
// page from the sidebar, so they would step from heading to heading; here they go from page to page again.
export const onRequest = defineRouteMiddleware((context) => {
	const route = context.locals.starlightRoute;
	const pages = flatten(route.sidebar).filter((link) => !link.href.includes('#'));
	const at = pages.findIndex((link) => link.isCurrent);
	if (at === -1) return;
	const { prev, next } = route.pagination;
	if (prev?.href.includes('#')) route.pagination.prev = pages[at - 1];
	if (next?.href.includes('#')) route.pagination.next = pages[at + 1];
});
