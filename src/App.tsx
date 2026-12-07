import './global.css'
import { legacyHref, resolveSiteRoute } from './app/routes'
import SiteApp from './app/SiteApp'

const requestedRoute = resolveSiteRoute(window.location.pathname)
const route =
  requestedRoute.type === 'redirect'
    ? { type: 'home' as const }
    : requestedRoute

if (requestedRoute.type === 'redirect')
  window.history.replaceState(
    null,
    '',
    legacyHref(
      requestedRoute.section,
      window.location.search,
      window.location.hash
    )
  )

const App = () => <SiteApp route={route} />

export default App
