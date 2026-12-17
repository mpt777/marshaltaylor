import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit()
	],
	server: {
		allowedHosts: ['marshaltaylor.com'],
		fs: {
		  allow: [
			'/usr/src/app/static', // Add this line to allow access to the static directory
			// other allowed directories can stay here if needed
		  ]
		},
	}
});
