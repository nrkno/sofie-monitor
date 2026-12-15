import bodyParser from 'body-parser'
import compression from 'compression' // compresses requests
import express from 'express'
import path from 'path'
import { registerApiHandlers } from './api/api.js'
import { registerCoreControlHandler } from './controllers/coreControl.js'
import { registerGlobalMessageFormhandler } from './controllers/globalMessageForm.js'
import { registerHealthHandler } from './controllers/health.js'
import { statusMessage } from './controllers/serverStatus.js'
import { serverVersions } from './controllers/serverVersions.js'
import { registerSofieInstancesHandler } from './controllers/sofieInstances.js'
import type { RequestWithTimer } from './RequestExtension.js'
import { callAsyncAsCallback } from './util/callAsyncAsCallback.js'

// Allow all SSL certificates, this is a temporary solution (ish)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'

// added support for env variable to enable running monitor alongside core
// for development purposes
const port = process.env.SOFIE_MONITOR_PORT || 3000

// Create Express server
const app = express()

// Express configuration
app.set('port', port)
app.set('views', path.join(__dirname, '../views'))
app.set('view engine', 'pug')
;(app as any).use(compression()) // hack to get around wrong typings in compression library
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, 'public'), { maxAge: 31557600000 }))

app.use((req, _res, next) => {
	const refresh = req.query.refresh
	if (refresh) {
		const refreshNumber = Number(refresh)
		if (refreshNumber > 0) {
			;(req as RequestWithTimer).refreshTimer = refreshNumber * 1000
		}
		return next() // Refresh of 0 or less => no refresh
	}

	;(req as RequestWithTimer).refreshTimer = 5 * 60 * 1000 // 5 minutes
	next()
})
/**
 * Primary app routes.
 */
registerHealthHandler(app)
app.get('/', (req, res) => callAsyncAsCallback(statusMessage, undefined, req, res))
app.get('/statusMessage', (req, res) => callAsyncAsCallback(statusMessage, undefined, req, res))
app.get('/serverVersions', (req, res) => callAsyncAsCallback(serverVersions, undefined, req as RequestWithTimer, res))
registerGlobalMessageFormhandler(app)
registerSofieInstancesHandler(app)
registerCoreControlHandler(app)

// REST API handler registration
registerApiHandlers(app)

export default app
