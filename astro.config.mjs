// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';
import fs from 'node:fs';

// Written by scripts/gen-reference.mjs together with the reference pages (npm run gen).
const referenceMenu = JSON.parse(fs.readFileSync(new URL('./src/data/reference-sidebar.json', import.meta.url), 'utf8'));

// https://astro.build/config
export default defineConfig({
	site: 'https://wrufeger.github.io',
	base: '/agentic-coding-template-docs',
	trailingSlash: 'always',
	redirects: {
		'/start/walkthrough': '/agentic-coding-template-docs/concepts/walkthrough/',
		'/de/start/walkthrough': '/agentic-coding-template-docs/de/concepts/walkthrough/',
	},
	integrations: [
		starlight({
			title: 'agentic-coding-template',
			defaultLocale: 'root',
			locales: {
				root: { label: 'English', lang: 'en' },
				de: { label: 'Deutsch', lang: 'de' },
			},
			plugins: [starlightLinksValidator()],
			customCss: ['./src/styles/home.css', './src/styles/file-tree-marks.css', './src/styles/chat-frame.css'],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/wrufeger/agentic-coding-template' },
			],
			editLink: {
				baseUrl: 'https://github.com/wrufeger/agentic-coding-template-docs/edit/main/',
			},
			components: { Sidebar: './src/components/Sidebar.astro' },
			// Prev/next links go from page to page, not through the reference heading links (see the file).
			routeMiddleware: './src/routeData.ts',
			sidebar: [
				{
					label: 'Guide',
					translations: { de: 'Anleitung' },
					items: [
						// A single page, so a link of its own instead of a one-page group (owner, 2026-12-06).
						'start/introduction',
						{
							label: 'Getting started',
							translations: { de: 'Erste Schritte' },
							items: [{ autogenerate: { directory: 'getting-started' } }],
						},
						{ label: 'Concepts', translations: { de: 'Konzepte' }, items: [{ autogenerate: { directory: 'concepts' } }] },
						{
							label: 'Guides',
							translations: { de: 'Anleitungen' },
							// Listed one by one so that guides/packages can sit in Extensions instead; a new guide needs a line here.
							items: [
								'guides/feedback',
								'guides/security-check',
								'guides/own-skills-and-rules',
								'guides/team',
								'guides/isolation',
								'guides/what-needs-what',
								'guides/further-reading',
							],
						},
						{
							label: 'Extensions',
							translations: { de: 'Erweiterungen' },
							items: ['guides/packages', { autogenerate: { directory: 'packages' } }],
						},
					],
				},
				{
					label: 'Technical',
					translations: { de: 'Technik' },
					items: [
						{
							label: 'How it works',
							translations: { de: 'Funktionsweise' },
							items: [{ autogenerate: { directory: 'technical/how-it-works' } }],
						},
						{
							label: 'Install and update',
							translations: { de: 'Installation und Update' },
							items: [{ autogenerate: { directory: 'technical/install-and-update' } }],
						},
						{
							label: 'Files and formats',
							translations: { de: 'Dateien und Formate' },
							items: [{ autogenerate: { directory: 'technical/files-and-formats' } }],
						},
						{
							label: 'Safety and isolation',
							translations: { de: 'Sicherheit und Isolation' },
							items: [{ autogenerate: { directory: 'technical/safety-and-isolation' } }],
						},
						{
							label: 'Building packages',
							translations: { de: 'Pakete bauen' },
							items: [{ autogenerate: { directory: 'technical/packages' } }],
						},
					],
				},
				{
					label: 'Reference',
					translations: { de: 'Referenz' },
					items: [
						// The index page stays a plain link; every other reference page is a collapsed group whose first link is the
						// page itself (Starlight opens a group that holds the current page) and then one link per `## ` heading.
						// The links carry the English anchor; Sidebar.astro swaps in the German one (the sidebar config is one for all languages).
						'reference',
						...referenceMenu.en.map((page, i) => ({
							label: page.title,
							translations: { de: referenceMenu.de[i].title },
							collapsed: true,
							items: [
								{ label: 'Overview', translations: { de: 'Übersicht' }, link: `/reference/${page.slug}/` },
								...page.entries.map((entry, j) => ({
									label: entry.label,
									translations: { de: referenceMenu.de[i].entries[j].label },
									link: `/reference/${page.slug}/#${entry.anchor}`,
								})),
							],
						})),
					],
				},
			],
		}),
	],
});
