// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';

// https://astro.build/config
export default defineConfig({
	site: 'https://wrufeger.github.io',
	base: '/agentic-coding-template-docs',
	trailingSlash: 'always',
	integrations: [
		starlight({
			title: 'agentic-coding-template',
			defaultLocale: 'root',
			locales: {
				root: { label: 'English', lang: 'en' },
				de: { label: 'Deutsch', lang: 'de' },
			},
			plugins: [starlightLinksValidator()],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/wrufeger/agentic-coding-template' },
			],
			editLink: {
				baseUrl: 'https://github.com/wrufeger/agentic-coding-template-docs/edit/main/',
			},
			components: { Sidebar: './src/components/Sidebar.astro' },
			sidebar: [
				{
					label: 'Guide',
					translations: { de: 'Anleitung' },
					items: [
						{ label: 'Start', translations: { de: 'Start' }, items: [{ autogenerate: { directory: 'start' } }] },
						{
							label: 'Getting started',
							translations: { de: 'Erste Schritte' },
							items: [{ autogenerate: { directory: 'getting-started' } }],
						},
						{ label: 'Concepts', translations: { de: 'Konzepte' }, items: [{ autogenerate: { directory: 'concepts' } }] },
						{ label: 'Guides', translations: { de: 'Anleitungen' }, items: [{ autogenerate: { directory: 'guides' } }] },
					],
				},
				{
					label: 'Technical',
					translations: { de: 'Technik' },
					items: [
						{ label: 'Deep dive', translations: { de: 'Deep Dive' }, items: [{ autogenerate: { directory: 'deep-dive' } }] },
						{ label: 'Reference', translations: { de: 'Referenz' }, items: [{ autogenerate: { directory: 'reference' } }] },
						{ label: 'Packages', translations: { de: 'Packages' }, items: [{ autogenerate: { directory: 'packages' } }] },
					],
				},
			],
		}),
	],
});
