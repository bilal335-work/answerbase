export interface DemoArticleSeed {
  slug: string;
  title: string;
  category: string;
  kind: "article" | "faq";
  content: string;
}

export const DEMO_WORKSPACE = {
  name: "Redbud Software (Fictional demo)",
  slug: "fieldnote-demo",
  productName: "Fieldnote",
  description:
    "Fictional demo workspace for Fieldnote, a field inspection and photo report app built for independent home and building inspectors.",
  ownerEmail: "nora@redbud.example",
  ownerName: "Nora Halvorsen",
  ownerPassword: "demo-fieldnote-2026",
};

export const DEMO_ARTICLES: DemoArticleSeed[] = [
  {
    slug: "getting-started-first-inspection",
    title: "Creating your first inspection report",
    category: "Getting started",
    kind: "article",
    content: `Start a new inspection from the Fieldnote home screen by tapping New Inspection and choosing a template such as Residential Buyer, Pre-Listing, or Commercial Walkthrough.

Enter the property address, inspection date, and client contact details before heading on site. Drafts save automatically to your device every few seconds, so you never lose checklist progress if you lock your phone.

When you finish walking the property, tap Review Report to check for any unanswered required sections. From there, you can publish a shareable web link or export a PDF for your client.`,
  },
  {
    slug: "supported-devices-browsers",
    title: "Which phones, tablets, and web browsers does Fieldnote support?",
    category: "Getting started",
    kind: "faq",
    content: `The Fieldnote mobile app runs on iPhone and iPad with iOS 16 or newer, and on Android phones and tablets running Android 12 or newer.

On desktop or laptop computers, the Fieldnote web dashboard supports current versions of Chrome, Safari, Firefox, and Microsoft Edge. We recommend at least 2 GB of free storage on mobile devices when capturing large photo sets.`,
  },
  {
    slug: "offline-field-mode",
    title: "Working offline in basements and rural areas",
    category: "Offline sync & mobile",
    kind: "article",
    content: `Fieldnote is built offline-first so you can complete full inspections inside concrete basements, attics, and rural properties without cell service or Wi-Fi.

Before leaving the office, open your scheduled inspection once while online so its template and property notes cache locally. While offline, every checklist note, defect rating, and photo stays in your device's local upload queue.

Once your phone reconnects to LTE or Wi-Fi, Fieldnote uploads queued photos in the background and marks the inspection Synced. Avoid signing out of the app while items are still pending in the queue, since signing out clears unsynced local storage.`,
  },
  {
    slug: "photo-limits-compression",
    title: "How many photos can I attach and how are they compressed?",
    category: "Offline sync & mobile",
    kind: "faq",
    content: `You can attach up to 400 photos per inspection report, with up to 12 photos per individual defect item.

To keep uploads fast over cellular connections, Fieldnote resizes uploaded photos to 2048 pixels on the longest edge using JPEG quality 85, which keeps crack and serial-plate details sharp while shrinking file size by roughly 75 percent. On the Studio plan, you can toggle Store Original Resolution in Settings to archive full-size camera originals alongside compressed report images.`,
  },
  {
    slug: "exporting-pdf-summary-reports",
    title: "Exporting PDF reports and summary sheets",
    category: "Reports & exports",
    kind: "article",
    content: `Open any completed inspection and select Export to generate a formatted PDF report. You can choose Full Report (all sections, photos, and general notes) or Defect Summary Only, which groups safety hazards and major repairs on the first pages for agents and buyers.

You can upload your company logo and inspector license number under Settings -> Report Branding so they appear on the PDF cover page. Web report links sent to clients remain active for 90 days by default, though you can download the PDF permanently at any time.`,
  },
  {
    slug: "csv-and-webhook-exports",
    title: "Exporting inspection logs to CSV",
    category: "Reports & exports",
    kind: "article",
    content: `From the Inspections list, click Export CSV to download a spreadsheet of your inspection dates, property addresses, client names, fee totals, and status. This works well for quarterly mileage logs or importing totals into accounting tools.

Fieldnote also supports per-report JSON exports for teams archiving raw checklist items. Direct two-way accounting integrations are not built in today.`,
  },
  {
    slug: "plans-pricing-inspector-seats",
    title: "Plans, inspector seats, and billing",
    category: "Billing & seats",
    kind: "article",
    content: `Fieldnote offers two straightforward plans with a 14-day free trial and no credit card required to start.

The Solo plan costs $39 per month and includes 1 inspector seat, unlimited inspections, PDF exports, and 25 GB of photo storage. The Studio plan costs $89 per month and includes 4 inspector seats, shared company templates, original-resolution photo archiving, and 200 GB of storage. Additional inspector seats on Studio cost $19 per month each. Paying annually saves 15 percent on either plan.`,
  },
  {
    slug: "updating-payment-method-invoices",
    title: "How do I update my payment card or download invoices?",
    category: "Billing & seats",
    kind: "faq",
    content: `Workspace owners can update their credit or debit card under Settings -> Billing -> Payment Method. Changes apply immediately to your next renewal.

Monthly PDF invoices are emailed to the billing contact on the 1st of each month, and past receipts can be downloaded anytime from Settings -> Billing -> Invoice History. You can also add a business address or tax ID to appear on future invoices.`,
  },
  {
    slug: "two-factor-authentication",
    title: "Setting up two-factor authentication (2FA)",
    category: "Account & security",
    kind: "article",
    content: `Protect your inspector account by turning on two-factor authentication under Settings -> Security. Fieldnote supports standard authenticator apps such as 1Password, Authy, or Google Authenticator using TOTP codes.

When you enable 2FA, Fieldnote displays 10 single-use recovery codes. Save those codes somewhere safe offline; if you lose your phone, a recovery code lets you sign back in without waiting on support.`,
  },
  {
    slug: "client-portal-data-retention",
    title: "How long are client inspection reports stored?",
    category: "Account & security",
    kind: "faq",
    content: `While your Fieldnote subscription is active, completed inspection reports and photos are stored indefinitely in your workspace archive.

If you cancel a paid subscription, your workspace moves to read-only archive mode for 60 days so you can export PDFs and CSV logs. Deleting your workspace permanently removes all reports, photos, and backups within 30 days.`,
  },
];
