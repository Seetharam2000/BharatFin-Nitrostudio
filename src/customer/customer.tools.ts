import { ToolDecorator as Tool, ExecutionContext, z } from '@nitrostack/core';
import { SUPPORTED_BANKS } from '../config/banks.js';
import {
  mockAccounts,
  mockConsents,
  mockLiabilities,
  mockCreditHealth,
} from '../data/mock.js';

export class CustomerTools {
  /**
   * TOOL 1: link_bank_account
   * Initiates account linking via RBI Account Aggregator framework.
   * TODO: Replace with Setu/Finvu/OneMoney API call to generate real consent URL
   */
  @Tool({
    name: 'link_bank_account',
    description:
      'Link a bank account via RBI Account Aggregator. Returns consent pending status with consent URL.',
    inputSchema: z.object({
      bankId: z
        .string()
        .describe('Bank identifier (e.g., sbi, hdfc, icici, axis, kotak, pnb)'),
      userId: z.string().describe('User identifier'),
    }),
  })
  async linkBankAccount(
    input: { bankId: string; userId: string },
    ctx: ExecutionContext
  ) {
    const bank = SUPPORTED_BANKS.find((b) => b.bankId === input.bankId);
    if (!bank) {
      throw new Error(`Bank ${input.bankId} not supported`);
    }

    // TODO: Replace with real AA provider call
    // const response = await setuClient.initiateConsent({
    //   userId: input.userId,
    //   bankId: input.bankId,
    //   scope: ['ACCOUNT', 'TRANSACTION', 'PROFILE'],
    // });

    const consentId = `consent_${Date.now()}`;
    const expiresIn = 24 * 60 * 60; // 24 hours

    ctx.logger.info(
      `Consent initiated for user ${input.userId} at bank ${bank.bankName}`
    );

    return {
      consentId,
      bankId: input.bankId,
      bankName: bank.bankName,
      status: 'pending' as const,
      aaProvider: bank.aaProvider,
      consentUrl: `https://aa.${bank.aaProvider}.co/consent/${consentId}`,
      expiresIn,
    };
  }

  /**
   * TOOL 2: fetch_account_data
   * Fetch aggregated account data (balance, currency, last updated).
   * TODO: Replace with Setu/Finvu/OneMoney API call to fetch real account data
   */
  @Tool({
    name: 'fetch_account_data',
    description:
      'Fetch aggregated account data including balance and last updated timestamp.',
    inputSchema: z.object({
      accountId: z.string().describe('Account identifier'),
    }),
  })
  async fetchAccountData(input: { accountId: string }, ctx: ExecutionContext) {
    const account = mockAccounts.get(input.accountId);
    if (!account) {
      throw new Error(`Account ${input.accountId} not found`);
    }

    // TODO: Replace with real AA provider call
    // const data = await finvuClient.fetchAccount({
    //   accountId: input.accountId,
    //   consentId: account.consentId,
    // });

    ctx.logger.info(`Fetched account data for ${input.accountId}`);

    return {
      accountId: account.accountId,
      bankName: account.bankName,
      accountNumber: account.accountNumber,
      accountType: account.accountType,
      balance: account.balance,
      currency: account.currency,
      lastUpdated: account.lastUpdated,
    };
  }

  /**
   * TOOL 3: list_supported_banks
   * Return list of supported banks from config.
   */
  @Tool({
    name: 'list_supported_banks',
    description: 'List all supported banks for account linking.',
    inputSchema: z.object({}),
  })
  async listSupportedBanks(_input: Record<string, never>, ctx: ExecutionContext) {
    ctx.logger.info('Listed supported banks');
    return SUPPORTED_BANKS;
  }

  /**
   * TOOL 4: check_consent_status
   * Check if all parties have consented to data sharing.
   * TODO: Replace with Aadhaar eKYC provider call
   */
  @Tool({
    name: 'check_consent_status',
    description:
      'Check consent status for a user and application. Returns whether all parties have consented.',
    inputSchema: z.object({
      userId: z.string().describe('User identifier'),
      applicationId: z.string().describe('Application identifier'),
    }),
  })
  async checkConsentStatus(
    input: { userId: string; applicationId: string },
    ctx: ExecutionContext
  ) {
    const consents = Array.from(mockConsents.values()).filter(
      (c) => c.userId === input.userId
    );

    // TODO: Replace with real eKYC provider call
    // const eKycStatus = await aadhaarProvider.verifyConsent({
    //   userId: input.userId,
    //   applicationId: input.applicationId,
    // });

    const allApproved = consents.every((c) => c.status === 'approved');
    const pending = consents
      .filter((c) => c.status === 'pending')
      .map((c) => c.bankId);

    ctx.logger.info(
      `Checked consent status for user ${input.userId}: ${allApproved ? 'all approved' : 'pending'}`
    );

    return {
      allPartiesConsented: allApproved,
      pendingApplicants: pending,
      consentDetails: consents.map((c) => ({
        bankId: c.bankId,
        status: c.status,
      })),
    };
  }

  /**
   * TOOL 5: fetch_liabilities_bureau
   * Fetch liabilities and credit score from bureau.
   * TODO: Replace with CIBIL/Experian/CRIF API call
   */
  @Tool({
    name: 'fetch_liabilities_bureau',
    description:
      'Fetch liabilities and credit score from credit bureau (CIBIL/Experian/CRIF).',
    inputSchema: z.object({
      userId: z.string().describe('User identifier'),
      bureau: z
        .enum(['cibil', 'experian', 'crif'])
        .optional()
        .describe('Credit bureau (defaults to CIBIL)'),
    }),
  })
  async fetchLiabilitiesBureau(
    input: { userId: string; bureau?: 'cibil' | 'experian' | 'crif' },
    ctx: ExecutionContext
  ) {
    const liabilities = Array.from(mockLiabilities.values()).filter(
      (l) => l.userId === input.userId
    );
    const creditHealth = mockCreditHealth.get(input.userId);

    // TODO: Replace with real bureau API call
    // const bureauData = await cibilClient.fetchReport({
    //   userId: input.userId,
    //   bureau: input.bureau || 'cibil',
    // });

    const totalOutstanding = liabilities.reduce(
      (sum, l) => sum + l.outstandingAmount,
      0
    );

    ctx.logger.info(
      `Fetched liabilities for user ${input.userId} from ${input.bureau || 'cibil'}`
    );

    return {
      userId: input.userId,
      creditScore: creditHealth?.creditScore || 650,
      liabilities: liabilities.map((l) => ({
        lenderName: l.lenderName,
        loanAmount: l.loanAmount,
        outstandingAmount: l.outstandingAmount,
        emi: l.emi,
        type: l.type,
      })),
      totalOutstanding,
    };
  }

  /**
   * TOOL 6: run_serviceability_calc
   * Compute loan eligibility based on income, expenses, and liabilities.
   */
  @Tool({
    name: 'run_serviceability_calc',
    description:
      'Calculate loan serviceability: effective expense, disposable income, eligible loan amount, and qualification status.',
    inputSchema: z.object({
      userId: z.string().describe('User identifier'),
      monthlyIncome: z.number().describe('Monthly income in INR'),
      declaredMonthlyExpense: z
        .number()
        .describe('Declared monthly expense in INR'),
      requestedLoanAmount: z.number().describe('Requested loan amount in INR'),
    }),
  })
  async runServiceabilityCalc(
    input: {
      userId: string;
      monthlyIncome: number;
      declaredMonthlyExpense: number;
      requestedLoanAmount: number;
    },
    ctx: ExecutionContext
  ) {
    // Effective expense = max(declared, 40% of income)
    const effectiveExpense = Math.max(
      input.declaredMonthlyExpense,
      input.monthlyIncome * 0.4
    );

    // Disposable income = income - effective expense
    const disposableIncome = input.monthlyIncome - effectiveExpense;

    // Eligible loan amount = disposable income * 60 (12 months * 5 years)
    const eligibleLoanAmount = disposableIncome * 60;

    // Qualifies if requested <= eligible
    const qualifies = input.requestedLoanAmount <= eligibleLoanAmount;

    ctx.logger.info(
      `Serviceability calc for user ${input.userId}: eligible=${eligibleLoanAmount}, qualifies=${qualifies}`
    );

    return {
      userId: input.userId,
      monthlyIncome: input.monthlyIncome,
      declaredMonthlyExpense: input.declaredMonthlyExpense,
      effectiveExpense,
      disposableIncome,
      requestedLoanAmount: input.requestedLoanAmount,
      eligibleLoanAmount,
      qualifies,
      computedAt: new Date().toISOString(),
    };
  }

  /**
   * TOOL 7: detect_variance
   * Detect variance between declared and verified values.
   */
  @Tool({
    name: 'detect_variance',
    description:
      'Detect variance between declared and verified values. Flags if variance > 10%.',
    inputSchema: z.object({
      fieldName: z.string().describe('Field name (e.g., monthlyIncome)'),
      declaredValue: z
        .union([z.string(), z.number()])
        .describe('Declared value'),
      verifiedValue: z
        .union([z.string(), z.number()])
        .describe('Verified value'),
    }),
  })
  async detectVariance(
    input: {
      fieldName: string;
      declaredValue: string | number;
      verifiedValue: string | number;
    },
    ctx: ExecutionContext
  ) {
    const declared =
      typeof input.declaredValue === 'number'
        ? input.declaredValue
        : parseFloat(input.declaredValue as string);
    const verified =
      typeof input.verifiedValue === 'number'
        ? input.verifiedValue
        : parseFloat(input.verifiedValue as string);

    const variancePercent =
      declared !== 0
        ? Math.abs((verified - declared) / declared) * 100
        : Math.abs(verified) * 100;

    const flagged = variancePercent > 10;

    ctx.logger.info(
      `Variance detected for ${input.fieldName}: ${variancePercent.toFixed(2)}% (flagged: ${flagged})`
    );

    return {
      fieldName: input.fieldName,
      declaredValue: input.declaredValue,
      verifiedValue: input.verifiedValue,
      variancePercent: Math.round(variancePercent * 100) / 100,
      flagged,
    };
  }

  /**
   * TOOL 8: get_credit_health_score
   * Get composite credit health score and label.
   */
  @Tool({
    name: 'get_credit_health_score',
    description:
      'Get composite credit health score and label (Excellent/Good/Fair/Poor).',
    inputSchema: z.object({
      userId: z.string().describe('User identifier'),
    }),
  })
  async getCreditHealthScore(
    input: { userId: string },
    ctx: ExecutionContext
  ) {
    const health = mockCreditHealth.get(input.userId);
    if (!health) {
      throw new Error(`Credit health data not found for user ${input.userId}`);
    }

    ctx.logger.info(
      `Retrieved credit health for user ${input.userId}: score=${health.creditScore}, label=${health.healthLabel}`
    );

    return health;
  }
}
