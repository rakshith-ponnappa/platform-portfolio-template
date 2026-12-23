// Golden set for the "Ask" assistant. `expect` lists doc-id prefixes that count as a correct hit.
// Update these when you change the content: /evals/ shows the results of every build.

export const golden: { q: string; expect: string[] }[] = [
  { q: 'What is the region failover drill?', expect: ['work/region-failover'] },
  { q: 'How are payment releases rolled back?', expect: ['work/payment-releases', 'profile/experience/example-bank'] },
  { q: 'What is runbook-kit?', expect: ['projects/runbook-kit'] },
  { q: 'What is cost-notes?', expect: ['projects/cost-notes'] },
  { q: 'Which certifications?', expect: ['profile/certifications'] },
  { q: 'What did Sam do at Demo Telecom?', expect: ['profile/experience/demo-telecom'] },
];

// These must be refused.
export const negatives: string[] = [
  'What is the capital of France?',
  'Recipe for chocolate cake',
  'Who won the cricket world cup?',
  'Explain quantum entanglement',
];
