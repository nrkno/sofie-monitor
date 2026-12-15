module.exports = {
	moduleFileExtensions: ['ts', 'js'],
	moduleNameMapper: {
		'^(\\.{1,2}/.*)\\.js$': '$1',
	},
	transform: {
		'^.+\\.(ts|tsx)$': [
			'ts-jest',
			{
				tsconfig: 'test/tsconfig.json',
				diagnostics: {
					ignoreCodes: ['TS2339', 151002],
				},
			},
		],
	},
	testMatch: ['**/test/**/*.test.(ts|js)'],
	testEnvironment: 'node',
}
