import { findParent } from './utils/dom.js'
import { init as initServiceMessages } from './views/serviceMessages/serviceMessages-client.js'
import './views/sofieInstances/sofieInstances-client.js'
import './views/coreControl/coreControl-client.js'
import { callAsyncAsCallback } from './utils/callAsyncAsCallback.js'

if (document.forms.namedItem('post-service-message')) {
	initServiceMessages()
}

// generalized handler for api actions (see /src/api/ for the actual api)

document.addEventListener('click', (event: Event) => {
	if (event.target instanceof HTMLElement && event.target.dataset.apiAction) {
		const { location, method } = event.target.dataset
		if (location) {
			callAsyncAsCallback(fetch, () => window.location.reload(), location, { method })
		}
	}
})

document.addEventListener('change', (event: Event) => {
	if (
		event.target instanceof HTMLInputElement &&
		event.target.willValidate &&
		event.target.form &&
		'skipValidate' in event.target.dataset === false
	) {
		const input = event.target
		const isValid = input.checkValidity()
		const parentGroup = findParent(input, { classNames: ['form-group'] })
		if (parentGroup) {
			parentGroup.classList.remove(isValid ? 'has-error' : 'has-success')
			parentGroup.classList.add(isValid ? 'has-success' : 'has-error')
		}
	}
})
