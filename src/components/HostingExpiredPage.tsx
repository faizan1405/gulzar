'use client';

import React, { useState } from 'react';

interface HostingExpiredPageProps {
  renewalUrl?: string;
}

export default function HostingExpiredPage({ renewalUrl = '' }: HostingExpiredPageProps) {
  const [showRenewalNotice, setShowRenewalNotice] = useState(false);
  const trimmedUrl = renewalUrl.trim();
  const hasRenewalUrl = Boolean(trimmedUrl);

  return (
    <main
      id="hosting-expired-screen"
      data-site-suspended="true"
      className="he-viewport"
      role="main"
      aria-labelledby="he-heading"
    >
      <style>{`
        body:has(#hosting-expired-screen) {
          margin: 0 !important;
          padding: 0 !important;
          background: #070b14 !important;
          overflow-x: hidden !important;
        }

        body:has(#hosting-expired-screen) .whatsapp-button-container,
        body:has(#hosting-expired-screen) .call-button-container {
          display: none !important;
        }

        .he-viewport {
          position: relative;
          min-height: 100vh;
          min-height: 100dvh;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
          box-sizing: border-box;
          background-color: #070b14;
          background-image:
            radial-gradient(circle at 50% 0%, rgba(245, 158, 11, 0.14) 0%, transparent 55%),
            radial-gradient(circle at 85% 85%, rgba(239, 68, 68, 0.08) 0%, transparent 45%),
            linear-gradient(rgba(255, 255, 255, 0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.025) 1px, transparent 1px);
          background-size: 100% 100%, 100% 100%, 36px 36px, 36px 36px;
          color: #f8fafc;
          font-family: var(--font-sans, 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif);
          z-index: 99999;
          overflow: hidden;
        }

        .he-card {
          position: relative;
          width: 100%;
          max-width: 540px;
          background: rgba(15, 23, 42, 0.82);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.09);
          border-radius: 24px;
          padding: 3rem 2.5rem 2.5rem;
          box-sizing: border-box;
          text-align: center;
          box-shadow:
            0 25px 60px -15px rgba(0, 0, 0, 0.7),
            0 0 40px -10px rgba(245, 158, 11, 0.12),
            inset 0 1px 0 0 rgba(255, 255, 255, 0.1);
          animation: heCardEnter 0.55s cubic-bezier(0.16, 1, 0.3, 1) both;
          overflow: hidden;
        }

        .he-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #f59e0b 0%, #ef4444 50%, #f59e0b 100%);
        }

        .he-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.375rem 0.9rem;
          border-radius: 9999px;
          background: rgba(245, 158, 11, 0.1);
          border: 1px solid rgba(245, 158, 11, 0.25);
          color: #fbbf24;
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.11em;
          text-transform: uppercase;
          margin-bottom: 1.75rem;
        }

        .he-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #f59e0b;
          box-shadow: 0 0 8px #f59e0b;
          animation: heDotPulse 2s ease-in-out infinite;
        }

        .he-icon-wrapper {
          position: relative;
          width: 84px;
          height: 84px;
          margin: 0 auto 1.75rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .he-icon-ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 1.5px solid rgba(245, 158, 11, 0.32);
          animation: heRingPulse 2.8s cubic-bezier(0.16, 1, 0.3, 1) infinite;
        }

        .he-icon-ring-delayed {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 1.5px solid rgba(239, 68, 68, 0.22);
          animation: heRingPulse 2.8s cubic-bezier(0.16, 1, 0.3, 1) 1.4s infinite;
        }

        .he-icon-circle {
          position: relative;
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.18) 0%, rgba(239, 68, 68, 0.15) 100%);
          border: 1px solid rgba(245, 158, 11, 0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fbbf24;
          box-shadow: 0 10px 25px -5px rgba(245, 158, 11, 0.25);
        }

        .he-heading {
          margin: 0 0 1rem;
          font-size: clamp(1.75rem, 4.5vw, 2.35rem);
          font-weight: 800;
          letter-spacing: 0.05em;
          line-height: 1.15;
          color: #ffffff;
          text-transform: uppercase;
        }

        .he-description {
          margin: 0 auto 2.25rem;
          max-width: 44ch;
          font-size: clamp(0.95rem, 2.2vw, 1.0625rem);
          line-height: 1.7;
          color: #cbd5e1;
          font-weight: 400;
        }

        .he-cta-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.625rem;
          width: 100%;
          max-width: 280px;
          padding: 0.95rem 1.85rem;
          border-radius: 12px;
          border: 1px solid rgba(251, 191, 36, 0.4);
          background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);
          color: #ffffff;
          font-family: inherit;
          font-size: 0.95rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          text-decoration: none;
          cursor: pointer;
          box-shadow:
            0 10px 25px -5px rgba(234, 88, 12, 0.45),
            inset 0 1px 0 0 rgba(255, 255, 255, 0.25);
          transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
        }

        .he-cta-btn:hover {
          transform: translateY(-2px);
          box-shadow:
            0 14px 30px -5px rgba(234, 88, 12, 0.6),
            inset 0 1px 0 0 rgba(255, 255, 255, 0.35);
          filter: brightness(1.05);
        }

        .he-cta-btn:active {
          transform: translateY(0);
        }

        .he-cta-btn:focus-visible {
          outline: 2px solid #fbbf24;
          outline-offset: 3px;
        }

        .he-notice-box {
          margin-top: 1.25rem;
          padding: 1rem 1.15rem;
          border-radius: 12px;
          background: rgba(30, 41, 59, 0.75);
          border: 1px solid rgba(245, 158, 11, 0.28);
          color: #e2e8f0;
          font-size: 0.85rem;
          line-height: 1.55;
          text-align: left;
          animation: heCardEnter 0.25s ease-out both;
        }

        .he-notice-title {
          display: block;
          font-weight: 600;
          color: #fbbf24;
          margin-bottom: 0.25rem;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .he-divider {
          height: 1px;
          width: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.08), transparent);
          margin: 2.25rem 0 1.25rem;
        }

        .he-meta-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 0.5rem 1.25rem;
          font-size: 0.75rem;
          color: #64748b;
        }

        .he-meta-item {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }

        .he-meta-code {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          color: #94a3b8;
          background: rgba(255, 255, 255, 0.04);
          padding: 0.15rem 0.45rem;
          border-radius: 4px;
          border: 1px solid rgba(255, 255, 255, 0.06);
        }

        @keyframes heCardEnter {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes heRingPulse {
          0% {
            transform: scale(0.95);
            opacity: 0.75;
          }
          100% {
            transform: scale(1.38);
            opacity: 0;
          }
        }

        @keyframes heDotPulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.45;
            transform: scale(0.85);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .he-card,
          .he-notice-box {
            animation: none !important;
          }
          .he-icon-ring,
          .he-icon-ring-delayed,
          .he-status-dot {
            animation: none !important;
          }
          .he-cta-btn {
            transition: none !important;
          }
        }

        @media (max-width: 480px) {
          .he-viewport {
            padding: 1rem;
          }
          .he-card {
            padding: 2.25rem 1.5rem 1.85rem;
            border-radius: 20px;
          }
          .he-icon-wrapper {
            width: 72px;
            height: 72px;
            margin-bottom: 1.35rem;
          }
          .he-icon-circle {
            width: 62px;
            height: 62px;
          }
          .he-cta-btn {
            max-width: 100%;
          }
        }
      `}</style>

      <section className="he-card">
        <div className="he-status-pill" aria-label="Service status: Suspended">
          <span className="he-status-dot" aria-hidden="true" />
          <span>Service Unavailable</span>
        </div>

        <div className="he-icon-wrapper" aria-hidden="true">
          <span className="he-icon-ring" />
          <span className="he-icon-ring-delayed" />
          <div className="he-icon-circle">
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
        </div>

        <h1 id="he-heading" className="he-heading">
          HOSTING EXPIRED
        </h1>

        <p className="he-description">
          This website is currently unavailable because its hosting subscription has expired. Please renew your hosting plan to restore access.
        </p>

        {hasRenewalUrl ? (
          <a
            href={trimmedUrl}
            className="he-cta-btn"
            rel="noopener noreferrer"
          >
            <span>RENEW NOW</span>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </a>
        ) : (
          <button
            type="button"
            className="he-cta-btn"
            onClick={() => setShowRenewalNotice((prev) => !prev)}
            aria-expanded={showRenewalNotice}
          >
            <span>RENEW NOW</span>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        )}

        {!hasRenewalUrl && showRenewalNotice && (
          <div className="he-notice-box" role="status">
            <span className="he-notice-title">Administrator Action Required</span>
            Please sign in to your hosting provider control panel or contact your billing administrator to renew the hosting subscription and restore website access.
          </div>
        )}

        <div className="he-divider" aria-hidden="true" />

        <div className="he-meta-row">
          <span className="he-meta-item">
            Status: <span className="he-meta-code">HTTP 503</span>
          </span>
          <span className="he-meta-item">
            Code: <span className="he-meta-code">HOSTING_SUBSCRIPTION_EXPIRED</span>
          </span>
        </div>
      </section>
    </main>
  );
}
