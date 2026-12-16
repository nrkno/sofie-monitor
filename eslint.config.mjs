import { generateEslintConfig } from '@sofie-automation/code-standard-preset/eslint/main.mjs'

const config = await generateEslintConfig({
	ignores: ['src/public/js/lib', 'copyStaticAssets.ts'],
})

config.push({
	// The data stores reject with plain strings and callers rely on that.
	// Changing them to Error objects is a behaviour change, so it is left for a separate change.
	files: ['src/data/**/dataStore.ts'],
	rules: {
		'@typescript-eslint/prefer-promise-reject-errors': 'off',
	},
})

export default config
