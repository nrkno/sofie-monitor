import { Application } from 'express'
import { callAsyncAsCallback } from '../../util/callAsyncAsCallback.js'
import logger from '../../util/logger.js'
import { EndpointDescription } from '../api.js'
import { setPeripheralSubDeviceStateHandler } from './peripheralDevices.js'

const PATHNAME = 'coreControl'
const endpoints: { [index: string]: EndpointDescription } = {}

export function registerCoreControlApiHandlers(app: Application, apiRoot: string): void {
	const path = `${apiRoot}/${PATHNAME}/peripheralDevice/subDevice/setState`
	app.post(`${path}`, (req, res) => callAsyncAsCallback(setPeripheralSubDeviceStateHandler, undefined, req, res))

	endpoints.setPeripheralSubDeviceState = {
		path,
		method: 'POST',
		useId: false,
	}

	logger.debug(`Registered core control handlers`, { endpoints })
}

export function getEndpoints(): { [index: string]: EndpointDescription } {
	return { ...endpoints }
}
