import React from 'react'
import { Layout } from '../components/Layout.js'
import { ResponsivePicture } from '../components/ResponsivePicture.js'

export function NotFoundPage() {
  return (
    <Layout>
      <section className="wrap inner not-found">
        <div className="eyebrow">Error / 404</div>
        <h1>Route unplugged</h1>
        <p className="intro">
          The page you requested is not connected on aisaaskit.app. Jump back to
          the homepage, browse the documentation or open the CLI command builder.
        </p>
        <div className="art-frame not-found-visual">
          <ResponsivePicture
            src="/img/not-found.webp"
            webpSrc="/img/not-found.webp"
            width={960}
            height={720}
            priority
            alt="Isometric illustration of two microchip modules with an unplugged ribbon connector between them"
          />
        </div>
        <div className="actions">
          <a className="button blue" href="/">
            Back to home <span>→</span>
          </a>
          <a className="button" href="/docs">
            Read Quickstart
          </a>
          <a className="button" href="/playground">
            Open Playground
          </a>
        </div>
      </section>
    </Layout>
  )
}
