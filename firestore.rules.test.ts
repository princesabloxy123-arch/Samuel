/**
 * Security Rules Verification Spec for Samuel Mascarenha Advocacia & Commodities
 * Verifies the "Dirty Dozen" adversarial payloads defined in security_spec.md.
 */
export interface AdversarialTestCase {
  id: string;
  description: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const dirtyDozenCases: AdversarialTestCase[] = [
  {
    id: 'P1',
    description: 'Shadow role escalation on /users/{uid} create',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'userA', role: 'admin', clientType: 'cliente' },
  },
  {
    id: 'P2',
    description: 'Shadow ghost field on /commodity_offers create',
    collection: 'commodity_offers',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ownerId: 'userA', isApprovedByAdmin: true },
  },
  {
    id: 'P3',
    description: 'Cross-user PII read on /users/{userB}',
    collection: 'users',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'P4',
    description: 'Unauthenticated list on /commodity_offers',
    collection: 'commodity_offers',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'P5',
    description: 'Cross-client read on /commodity_offers/{offerOfB}',
    collection: 'commodity_offers',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'P6',
    description: 'Cross-client read on /client_reports/{reportOfB}',
    collection: 'client_reports',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'P7',
    description: 'Identity spoofing on /case_inquiries create',
    collection: 'case_inquiries',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ownerId: 'userB', area: 'Consignados' },
  },
  {
    id: 'P8',
    description: 'Client self-approving commodity offer status/counterOfferBrl',
    collection: 'commodity_offers',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { status: 'Aprovada', counterOfferBrl: 999999 },
  },
  {
    id: 'P9',
    description: 'Terminal state mutation on closed case_inquiry',
    collection: 'case_inquiries',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { situationContext: 'Tampering after closed' },
  },
  {
    id: 'P10',
    description: 'ID poisoning with invalid characters or >128 length',
    collection: 'case_inquiries',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'P11',
    description: 'Client-forged timestamp on /appointments create',
    collection: 'appointments',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 'P12',
    description: 'Unverified email spoofing admin on /office_settings/public',
    collection: 'office_settings',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
];
