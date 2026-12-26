import React from 'react'
import { Layout } from '../components/Layout.js'
import { version } from '../data/landing.js'

export type SiteLegalKind = 'terms' | 'privacy' | 'refunds'

export function LegalPage({ kind }: { kind: SiteLegalKind }) {
  return (
    <Layout>
      <div className="wrap inner legal-page">
        <div className="eyebrow">Legal &amp; Compliance · AISaaS Kit v{version}</div>

        {kind === 'terms' ? (
          <article className="legal-article">
            <h1>Terms of Service</h1>
            <p className="intro">
              Effective December 26, 2026. AISaaS Kit (<code>aisaaskit.app</code>) and
              AISaaS Console (<code>console.aisaaskit.app</code>) are developer software
              products operated by <strong>Convee</strong>.
            </p>

            <h2>1. Developer Software &amp; Non-Payment-Processor Notice</h2>
            <p>
              AISaaS Kit provides an MIT-licensed TypeScript SDK, CLI, and coding-agent skills
              for building web applications on Cloudflare Workers, D1, R2, and Node.js. AISaaS
              Console provides scheduled Rubric v5 SEO/GEO static patrols, BYO Runner ticket
              dispatch, first-party /e funnel analytics, and 4-layer AI unit-economics
              tracking.{' '}
              <strong>
                Convee and AISaaS Kit are developer tooling and SaaS observability providers —
                we are not a payment processor, payment facilitator, or money transmitter.
              </strong>{' '}
              Any billing helper modules in our open-source SDK are optional client/webhook code
              templates that developers connect directly to their own independent merchant
              accounts.
            </p>

            <h2>2. Merchant of Record &amp; Pricing</h2>
            <p>
              All paid orders for AISaaS Console Cloud plans (Pro Indie $29/mo, Studio Fleet
              $99/mo, Enterprise $399/mo), Patrol &amp; Eval Credit Packs ($10 per 250
              non-expiring credits), and Vertical Production Blueprints ($149 single / $299
              all-3 bundle) are processed by <strong>Paddle.com</strong> as our Merchant of
              Record. Paddle handles checkout, VAT/sales tax collection, invoicing, and payment
              compliance.
            </p>

            <h2>3. Open-Source &amp; Commercial Licenses</h2>
            <p>
              Public packages in <code>github.com/aisaaskit/kit</code> and on npm are licensed
              under the MIT License ($0 forever). Vertical Production Blueprints grant a
              perpetual, non-exclusive commercial license to build and ship unlimited SaaS
              applications from the source code, without redistributing or reselling the raw
              starter repositories as competing templates.
            </p>

            <h2>4. Acceptable Use &amp; Support</h2>
            <p>
              You agree to audit only domains you own or have permission to inspect. For
              account, billing, or legal inquiries, contact{' '}
              <a href="mailto:support@aisaaskit.app">support@aisaaskit.app</a>.
            </p>
          </article>
        ) : null}

        {kind === 'privacy' ? (
          <article className="legal-article">
            <h1>Privacy Policy</h1>
            <p className="intro">
              Effective December 26, 2026. This policy describes how <strong>Convee</strong>{' '}
              handles data across <code>aisaaskit.app</code> and{' '}
              <code>console.aisaaskit.app</code>.
            </p>

            <h2>1. Information We Collect</h2>
            <p>
              Browsing documentation on <code>aisaaskit.app</code> requires no account. When
              you run the public GEO Auditor (<code>/audit</code>), we fetch only the publicly
              accessible URL you submit and apply temporary per-IP rate limiting in memory.
              When you sign into AISaaS Console via Google OAuth, we store your email address,
              display name, workspace roles, and the project telemetry you configure.
            </p>

            <h2>2. Payment Processing via Paddle.com</h2>
            <p>
              All paid transactions are handled exclusively by <strong>Paddle.com</strong> as
              Merchant of Record. Convee never sees, processes, or stores credit card numbers
              or bank credentials. We receive only order and subscription status events needed
              to activate your workspace tier, credit packs, or Blueprint repository access.
            </p>

            <h2>3. Data Security &amp; No Data Sales</h2>
            <p>
              We do not sell personal data or share customer telemetry with third-party
              advertisers. Encrypted Vault credentials and API tokens are isolated per
              workspace and transmitted exclusively over HTTPS.
            </p>

            <h2>4. Deletion &amp; Privacy Requests</h2>
            <p>
              To access, export, or permanently delete your account data, email{' '}
              <a href="mailto:support@aisaaskit.app">support@aisaaskit.app</a>. We fulfill
              verified requests within 7 business days.
            </p>
          </article>
        ) : null}

        {kind === 'refunds' ? (
          <article className="legal-article">
            <h1>Refund Policy</h1>
            <p className="intro">
              Effective December 26, 2026. All paid purchases for AISaaS Console Cloud and
              Vertical Production Blueprints are billed by <strong>Paddle.com</strong> as
              Merchant of Record.
            </p>

            <h2>1. 14-Day Full Refund Policy</h2>
            <p>
              Every paid subscription (Pro Indie, Studio Fleet, Enterprise), Patrol &amp; Eval
              Credit Pack ($10 / 250 credits), and Vertical Production Blueprint ($149 single
              or $299 all-3 bundle) is covered by a <strong>14-day full refund guarantee</strong>{' '}
              from the date of purchase. If the product does not fit your engineering workflow,
              contact us within 14 calendar days for a full refund to your original payment
              method.
            </p>

            <h2>2. Canceling Monthly Subscriptions</h2>
            <p>
              You may cancel your AISaaS Console Cloud subscription at any time from the
              Console Billing dashboard or through the link on your Paddle receipt. Your access
              continues through the end of the current paid period with no further charges.
            </p>

            <h2>3. How to Request a Refund</h2>
            <p>
              Send your Paddle order ID or account email to{' '}
              <a href="mailto:support@aisaaskit.app">support@aisaaskit.app</a>, or submit a
              request via Paddle Buyer Support from your purchase receipt. Approved refunds are
              typically returned within 3–5 business days.
            </p>
          </article>
        ) : null}
      </div>
    </Layout>
  )
}
