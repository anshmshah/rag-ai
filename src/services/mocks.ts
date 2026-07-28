import { ChatSession, Document, Message, User } from '@/types/backend';

export const mockUser: User = {
  id: 'demo-user-123',
  email: 'recruiter@enterprise-saas.com'
};

export const mockDocuments: Document[] = [
  { id: 'doc-1', userId: 'demo-user-123', fileName: 'Q3_Financial_Report.pdf', filePath: '/docs/q3.pdf', uploadedAt: new Date(Date.now() - 86400000).toISOString() },
  { id: 'doc-2', userId: 'demo-user-123', fileName: 'Security_Compliance_2026.pdf', filePath: '/docs/sec.pdf', uploadedAt: new Date(Date.now() - 172800000).toISOString() },
  { id: 'doc-3', userId: 'demo-user-123', fileName: 'Employee_Handbook.pdf', filePath: '/docs/emp.pdf', uploadedAt: new Date(Date.now() - 259200000).toISOString() },
];

export const mockSessions: ChatSession[] = [
  { id: 'sess-1', userId: 'demo-user-123', title: 'Q3 Earnings Analysis', createdAt: new Date(Date.now() - 3600000).toISOString(), expiresAt: new Date(Date.now() + 86400000 * 7).toISOString() },
  { id: 'sess-2', userId: 'demo-user-123', title: 'SOC2 Compliance Audit', createdAt: new Date(Date.now() - 7200000).toISOString(), expiresAt: new Date(Date.now() + 86400000 * 7).toISOString() },
];

export const mockMessages: Record<string, Message[]> = {
  'sess-1': [
    { id: 'msg-1', sessionId: 'sess-1', role: 'user', content: 'Summarize the Q3 financial report.', createdAt: new Date(Date.now() - 3500000).toISOString() },
    { id: 'msg-2', sessionId: 'sess-1', role: 'assistant', content: 'Based on the Q3 Financial Report, the company saw a **14% year-over-year revenue increase**, driven primarily by the Enterprise segment. \n\n`[Citation: Q3_Financial_Report.pdf, Page 4]`', createdAt: new Date(Date.now() - 3495000).toISOString() }
  ],
  'sess-2': [
    { id: 'msg-3', sessionId: 'sess-2', role: 'user', content: 'What are our data retention policies?', createdAt: new Date(Date.now() - 7100000).toISOString() },
    { id: 'msg-4', sessionId: 'sess-2', role: 'assistant', content: 'All customer data must be retained for a minimum of 7 years on encrypted storage. Vector indexes are soft-deleted immediately upon tenant request, with hard-deletion occurring after 30 days.\n\n`[Citation: Security_Compliance_2026.pdf, Section 3.2]`', createdAt: new Date(Date.now() - 7095000).toISOString() }
  ]
};
