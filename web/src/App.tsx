import React from 'react'
import { RouterProvider, usePathname } from './lib/router.js'
import { AuditPage } from './pages/AuditPage.js'
import { DocsAgentPage } from './pages/docs/DocsAgentPage.js'
import { DocsCliPage } from './pages/docs/DocsCliPage.js'
import { DocsEvalsPage } from './pages/docs/DocsEvalsPage.js'
import { DocsGrowthPage } from './pages/docs/DocsGrowthPage.js'
import { DocsIndexPage } from './pages/docs/DocsIndexPage.js'
import { DocsKitPage } from './pages/docs/DocsKitPage.js'
import { DocsWorkflowsPage } from './pages/docs/DocsWorkflowsPage.js'
import { HomePage } from './pages/HomePage.js'
import { LegalPage } from './pages/LegalPage.js'
import { NotFoundPage } from './pages/NotFoundPage.js'
import { PackagesPage } from './pages/PackagesPage.js'
import { PlaygroundPage } from './pages/PlaygroundPage.js'
import { PricingPage } from './pages/PricingPage.js'

function PageSwitch() {
  const path = usePathname()
  switch (path) {
    case '/':
      return <HomePage />
    case '/docs':
      return <DocsIndexPage />
    case '/docs/workflows':
      return <DocsWorkflowsPage />
    case '/docs/cli':
      return <DocsCliPage />
    case '/docs/kit':
      return <DocsKitPage />
    case '/docs/agent':
      return <DocsAgentPage />
    case '/docs/evals':
      return <DocsEvalsPage />
    case '/docs/growth':
      return <DocsGrowthPage />
    case '/packages':
      return <PackagesPage />
    case '/playground':
      return <PlaygroundPage />
    case '/pricing':
      return <PricingPage />
    case '/audit':
      return <AuditPage />
    case '/terms':
      return <LegalPage kind="terms" />
    case '/privacy':
      return <LegalPage kind="privacy" />
    case '/refunds':
      return <LegalPage kind="refunds" />
    default:
      return <NotFoundPage />
  }
}

export function App({ initialPath }: { initialPath?: string }) {
  return (
    <RouterProvider initialPath={initialPath}>
      <PageSwitch />
    </RouterProvider>
  )
}
