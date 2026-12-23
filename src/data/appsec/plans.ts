// Minimum tier for the specific example as written. Paid features still require entitlement.
export const plans = ['Free', 'Pro', 'Business', 'Enterprise'] as const;
export type Plan = (typeof plans)[number];
export function supports(selected: string, minimum: string) {
  return !selected || plans.indexOf(selected as Plan) >= plans.indexOf(minimum as Plan);
}

const minimums: Record<Plan, string[]> = {
  Free: [
    'F-01',
    'F-05',
    'F-06',
    'F-07',
    'F-08',
    'F-09',
    'F-10',
    'F-11',
    'F-12',
    'A-10',
    'A-13',
    'A-14',
    'A-15',
    'A-16',
    'A-17',
    'A-18',
    'AG-01',
    'AG-02',
    'AG-03',
    'AG-04',
    'AG-05',
    'AG-09',
  ],
  Pro: ['F-03', 'F-04', 'F-04B', 'E-04', 'E-06', 'E-07', 'E-09'],
  Business: ['F-02', 'F-13', 'E-05'],
  Enterprise: [
    'E-01',
    'E-02',
    'E-03',
    'E-08',
    'A-01',
    'A-02',
    'A-03',
    'A-04',
    'A-05',
    'A-06',
    'A-07',
    'A-08',
    'A-09',
    'A-11',
    'A-12',
    'A-19',
    'A-20',
    'A-21',
    'AG-06',
    'AG-07',
    'AG-08',
  ],
};
export function recipePlan(id: string): Plan {
  // All JSON templates use the Enterprise Log action, even for simple IP limits.
  if (id.startsWith('RL-')) return 'Enterprise';
  const tier = plans.find((p) => minimums[p].includes(id));
  if (!tier) throw new Error('Missing AppSec plan for ' + id);
  return tier;
}

const features: Record<string, string> = {
  'F-03': 'SBFM',
  'E-06': 'SBFM + mTLS',
  'A-16': 'mTLS',
  'A-01': 'Bot Management',
  'A-02': 'Bot Management',
  'A-03': 'Bot Management',
  'A-04': 'Bot Management',
  'A-05': 'Advanced Rate Limiting',
  'A-06': 'Advanced Rate Limiting',
  'A-07': 'Advanced Rate Limiting',
  'A-08': 'Malicious uploads',
  'A-09': 'Malicious uploads',
  'A-11': 'API Shield',
  'A-12': 'Client-Side Security Advanced',
  'A-19': 'Advanced application security',
  'A-20': 'Bot Management',
  'A-21': 'Advanced Rate Limiting',
  'AG-06': 'Advanced application security',
};
export function requirement(id: string) {
  const tier = recipePlan(id);
  return [tier === 'Enterprise' ? tier : tier + '+', features[id]].filter(Boolean).join(' · ');
}

export function fieldPlan(plan: string, name: string): Plan {
  if (name === 'cf.bot_management.verified_bot') return 'Free'; // Rate limiting only below Enterprise.
  if (plan === 'Pro+') return 'Pro';
  if (plan === 'Business+' || plan === 'Response / counting') return 'Business';
  if (['HTTP', 'mTLS', 'Rate limiting', 'Leaked credentials'].includes(plan)) return 'Free';
  return 'Enterprise';
}
