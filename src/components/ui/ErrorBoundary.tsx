import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { FIREBASE_PROJECT_ID, FIRESTORE_DATABASE_ID } from '../../firebase';

interface ErrorBoundaryState {
  hasError: boolean;
  rawMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; onReset?: () => void },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; onReset?: () => void }) {
    super(props);
    this.state = { hasError: false, rawMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      rawMessage: error?.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let friendlyTitle = 'Unable to complete database request';
    let friendlyDetail = 'Please sign in again or retry the operation.';
    let isQuotaError = false;

    try {
      const parsed = JSON.parse(this.state.rawMessage) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed?.error) {
        if (parsed.error.includes('Quota exceeded')) {
          isQuotaError = true;
          friendlyTitle = 'Daily Firestore free-tier quota reached';
          friendlyDetail =
            'The free-tier daily quota resets at midnight Pacific time. You can inspect or upgrade your database quota in the Firebase Console.';
        } else if (parsed.error.includes('Missing or insufficient permissions')) {
          friendlyTitle = 'Doctor access permission required';
          friendlyDetail = `Access to ${parsed.path ?? 'clinic data'} (${parsed.operationType ?? 'read'}) was denied by Firestore security rules. Ensure you are signed in with a verified Google doctor account.`;
        } else {
          friendlyDetail = parsed.error;
        }
      }
    } catch {
      friendlyDetail = this.state.rawMessage;
    }

    const upgradeUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/firestore/databases/${FIRESTORE_DATABASE_ID}/data?openUpgradeDialog=true`;

    return (
      <div
        role="alert"
        className="flex min-h-screen w-full items-center justify-center bg-[#F1F3F2] p-6 text-[#111315]"
      >
        <div className="w-full max-w-md rounded-[24px] border border-black/8 bg-white p-7 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FEECEC] text-[#D14343]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#111315]">{friendlyTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5C646B]">{friendlyDetail}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, rawMessage: '' });
                this.props.onReset?.();
              }}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[#111315] px-5 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Try again
            </button>

            {isQuotaError && (
              <a
                href={upgradeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center rounded-full border border-black/15 px-4 py-2 text-xs font-medium text-[#111315] hover:bg-black/5"
              >
                Open Firebase Console
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }
}
