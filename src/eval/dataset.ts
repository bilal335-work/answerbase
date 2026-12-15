export interface EvalCase {
  id: string;
  question: string;
  expectedSlug: string | null;
}

export const EVAL_DATASET: EvalCase[] = [
  {
    id: "Q01",
    question: "How do I start my first inspection report?",
    expectedSlug: "getting-started-first-inspection",
  },
  {
    id: "Q02",
    question: "Do checklist drafts save automatically on my phone?",
    expectedSlug: "getting-started-first-inspection",
  },
  {
    id: "Q03",
    question: "Which iOS and Android versions are supported?",
    expectedSlug: "supported-devices-browsers",
  },
  {
    id: "Q04",
    question: "What desktop web browsers work with Fieldnote?",
    expectedSlug: "supported-devices-browsers",
  },
  {
    id: "Q05",
    question: "Does Fieldnote work offline in basements without cell service?",
    expectedSlug: "offline-field-mode",
  },
  {
    id: "Q06",
    question: "What happens if I sign out while photos are still in the upload queue?",
    expectedSlug: "offline-field-mode",
  },
  {
    id: "Q07",
    question: "How many photos can I attach to a single inspection?",
    expectedSlug: "photo-limits-compression",
  },
  {
    id: "Q08",
    question: "How are uploaded inspection photos resized or compressed?",
    expectedSlug: "photo-limits-compression",
  },
  {
    id: "Q09",
    question: "Can I export a Defect Summary Only PDF?",
    expectedSlug: "exporting-pdf-summary-reports",
  },
  {
    id: "Q10",
    question: "How long do client web report links stay active?",
    expectedSlug: "exporting-pdf-summary-reports",
  },
  {
    id: "Q11",
    question: "Can I download a CSV spreadsheet of my inspection logs?",
    expectedSlug: "csv-and-webhook-exports",
  },
  {
    id: "Q12",
    question: "How much does the Studio plan cost and how many inspector seats does it include?",
    expectedSlug: "plans-pricing-inspector-seats",
  },
  {
    id: "Q13",
    question: "Where do I update my credit card or download monthly invoices?",
    expectedSlug: "updating-payment-method-invoices",
  },
  {
    id: "Q14",
    question: "How do I turn on two-factor authentication with recovery codes?",
    expectedSlug: "two-factor-authentication",
  },
  {
    id: "Q15",
    question: "How long are reports kept if I cancel my subscription?",
    expectedSlug: "client-portal-data-retention",
  },
  {
    id: "Q16",
    question: "Do you offer a native Apple Watch companion app?",
    expectedSlug: null,
  },
  {
    id: "Q17",
    question: "Can Fieldnote calculate structural steel beam loads?",
    expectedSlug: null,
  },
  {
    id: "Q18",
    question: "Do you sign HIPAA business associate agreements?",
    expectedSlug: null,
  },
  {
    id: "Q19",
    question: "Can I import drone LiDAR point clouds into an inspection?",
    expectedSlug: null,
  },
  {
    id: "Q20",
    question: "Do you provide 24/7 weekend emergency dispatch by phone?",
    expectedSlug: null,
  },
];
