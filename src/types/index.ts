export interface Account {
  accountId: string;
  userId: string;
  bankId: string;
  bankName: string;
  accountNumber: string;
  accountType: 'savings' | 'current' | 'credit';
  balance: number;
  currency: string;
  lastUpdated: string; // ISO timestamp
}

export interface Consent {
  consentId: string;
  userId: string;
  bankId: string;
  status: 'pending' | 'approved' | 'rejected' | 'revoked';
  consentUrl: string;
  aaProvider: 'setu' | 'finvu' | 'onemoney';
  createdAt: string;
  expiresAt: string;
}

export interface Liability {
  liabilityId: string;
  userId: string;
  lenderName: string;
  loanAmount: number;
  outstandingAmount: number;
  emi: number;
  tenure: number; // months
  rateOfInterest: number;
  type: 'personal' | 'home' | 'auto' | 'credit_card';
}

export interface ServiceabilityResult {
  userId: string;
  monthlyIncome: number;
  declaredMonthlyExpense: number;
  effectiveExpense: number; // max(declared, 40% of income)
  disposableIncome: number;
  requestedLoanAmount: number;
  eligibleLoanAmount: number;
  qualifies: boolean;
  computedAt: string;
}

export interface CreditHealth {
  userId: string;
  creditScore: number; // 300–900
  healthLabel: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  liabilitiesCount: number;
  totalOutstanding: number;
  defaultHistory: boolean;
  lastUpdated: string;
}

export interface Application {
  applicationId: string;
  userId: string;
  bankId: string;
  applicantName: string;
  applicantEmail: string;
  loanAmount: number;
  status: 'pending' | 'approved' | 'rejected' | 'exception';
  createdAt: string;
  /** 'joint' applications require consent from every applicant before data can be pulled. */
  applicationType?: 'single' | 'joint';
  /** userIds of co-applicants on a joint application. */
  coApplicantUserIds?: string[];
  serviceabilityResult?: ServiceabilityResult;
  variances?: VarianceFlag[];
  reviewerNote?: string;
  reviewedAt?: string;
}

export interface VarianceFlag {
  fieldName: string;
  declaredValue: string | number;
  verifiedValue: string | number;
  variancePercent: number;
  flagged: boolean; // true if >10%
}
