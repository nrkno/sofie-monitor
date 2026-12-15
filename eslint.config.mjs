import { generateEslintConfig } from '@sofie-automation/code-standard-preset/eslint/main.mjs'

const config = await generateEslintConfig({
	ignores: ['src/public/js/lib', 'copyStaticAssets.ts'],
})

config.push(
	{
		// Browser code, not Node: fetch is available
		files: ['src/public/**/*.ts'],
		rules: {
			'n/no-unsupported-features/node-builtins': 'off',
		},
	},
	{
		// The data stores reject with plain strings and callers rely on that.
		// Changing them to Error objects is a behaviour change, so it is left for a separate change.
		files: ['src/data/**/dataStore.ts'],
		rules: {
			'@typescript-eslint/prefer-promise-reject-errors': 'off',
		},
	}
)

export default config
