// Local UI events only. No visitor data leaves the browser.
export const tracking = {
  events: {
    page_engaged: { source: 'client', passive: false },
    tool_started: { source: 'client', passive: false },
    tool_generated: { source: 'client', passive: false },
    export_copied: { source: 'client', passive: false },
  },
} as const
