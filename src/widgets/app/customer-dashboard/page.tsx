'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

export const dynamic = 'force-dynamic';

interface Account {
  accountId: string;
  bankName: string;
  accountNumber: string;
  accountType: 'savings' | 'current' | 'credit';
  balance: number;
  currency: string;
  lastUpdated: string;
}

interface CreditHealth {
  userId: string;
  creditScore: number;
  healthLabel: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  liabilitiesCount: number;
  totalOutstanding: number;
  defaultHistory: boolean;
  lastUpdated: string;
}

interface DashboardData {
  accounts?: Account[];
  creditHealth?: CreditHealth;
}

export default function CustomerDashboard() {
  const theme = useTheme();
  const { isReady, getToolOutput } = useWidgetSDK();

  const data = getToolOutput<DashboardData>();

  if (!isReady) {
    return (
      <div
        style={{
          padding: '24px',
          textAlign: 'center',
          color: theme === 'dark' ? '#fff' : '#000',
        }}
      >
        Initializing...
      </div>
    );
  }

  if (!data) {
    return (
      <div
        style={{
          padding: '24px',
          textAlign: 'center',
          color: theme === 'dark' ? '#fff' : '#000',
        }}
      >
        Loading dashboard...
      </div>
    );
  }

  const isDark = theme === 'dark';
  const bgColor = isDark ? '#1a1a1a' : '#ffffff';
  const cardBg = isDark ? '#2d2d2d' : '#f9fafb';
  const textColor = isDark ? '#ffffff' : '#000000';
  const mutedColor = isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)';
  const borderColor = isDark ? '#444' : '#e5e7eb';

  const accounts = data.accounts ?? [];
  const creditHealth = data.creditHealth;

  const getHealthColor = (label: string) => {
    switch (label) {
      case 'Excellent':
        return '#10b981';
      case 'Good':
        return '#3b82f6';
      case 'Fair':
        return '#f59e0b';
      case 'Poor':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const getHealthIcon = (label: string) => {
    switch (label) {
      case 'Excellent':
        return '⭐';
      case 'Good':
        return '👍';
      case 'Fair':
        return '⚠️';
      case 'Poor':
        return '❌';
      default:
        return '❓';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div
      style={{
        padding: '24px',
        background: bgColor,
        color: textColor,
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <h1 style={{ margin: '0 0 24px 0', fontSize: '28px', fontWeight: 'bold' }}>
        💰 Customer Dashboard
      </h1>

      {/* Credit Health Card */}
      {creditHealth && (
        <div
          style={{
            background: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px',
            }}
          >
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>
              Credit Health
            </h2>
            <span
              style={{
                fontSize: '24px',
                padding: '8px 12px',
                borderRadius: '8px',
                background: getHealthColor(creditHealth.healthLabel),
                color: 'white',
              }}
            >
              {getHealthIcon(creditHealth.healthLabel)}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '16px',
            }}
          >
            <div>
              <div style={{ fontSize: '12px', color: mutedColor, marginBottom: '4px' }}>
                Credit Score
              </div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {creditHealth.creditScore}
              </div>
              <div style={{ fontSize: '12px', color: mutedColor }}>
                {creditHealth.healthLabel}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: mutedColor, marginBottom: '4px' }}>
                Active Liabilities
              </div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {creditHealth.liabilitiesCount}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: mutedColor, marginBottom: '4px' }}>
                Outstanding
              </div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
                {formatCurrency(creditHealth.totalOutstanding)}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: mutedColor, marginBottom: '4px' }}>
                Default History
              </div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
                {creditHealth.defaultHistory ? '⚠️ Yes' : '✅ No'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Accounts Section */}
      <div>
        <h2 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600' }}>
          Linked Accounts ({accounts.length})
        </h2>

        {accounts.length === 0 ? (
          <div
            style={{
              background: cardBg,
              border: `1px solid ${borderColor}`,
              borderRadius: '12px',
              padding: '24px',
              textAlign: 'center',
              color: mutedColor,
            }}
          >
            No accounts linked yet. Link your first bank account to get started.
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '16px',
            }}
          >
            {accounts.map((account) => (
              <div
                key={account.accountId}
                style={{
                  background: cardBg,
                  border: `1px solid ${borderColor}`,
                  borderRadius: '12px',
                  padding: '16px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'start',
                    marginBottom: '12px',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '14px', color: mutedColor }}>
                      {account.bankName}
                    </div>
                    <div style={{ fontSize: '12px', color: mutedColor, marginTop: '4px' }}>
                      {account.accountType.charAt(0).toUpperCase() +
                        account.accountType.slice(1)}{' '}
                      Account
                    </div>
                  </div>
                  <span style={{ fontSize: '20px' }}>🏦</span>
                </div>

                <div
                  style={{
                    background: isDark ? '#1a1a1a' : '#f3f4f6',
                    borderRadius: '8px',
                    padding: '12px',
                    marginBottom: '12px',
                  }}
                >
                  <div style={{ fontSize: '12px', color: mutedColor, marginBottom: '4px' }}>
                    Account Number
                  </div>
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      fontFamily: 'monospace',
                    }}
                  >
                    ••••{account.accountNumber.slice(-4)}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'end',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '12px', color: mutedColor }}>Balance</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', marginTop: '4px' }}>
                      {formatCurrency(account.balance)}
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', color: mutedColor, textAlign: 'right' }}>
                    Updated
                    <br />
                    {new Date(account.lastUpdated).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CTA Section */}
      <div
        style={{
          marginTop: '24px',
          padding: '16px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '12px',
          color: 'white',
          textAlign: 'center',
        }}
      >
        <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '600' }}>
          Check Your Loan Eligibility
        </h3>
        <p style={{ margin: '0', fontSize: '14px', opacity: 0.9 }}>
          Based on your linked accounts and credit health, see how much you can borrow.
        </p>
      </div>
    </div>
  );
}
