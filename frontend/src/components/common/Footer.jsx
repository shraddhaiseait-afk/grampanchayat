import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ShieldCheck, HelpCircle, X } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  const [modal, setModal] = useState(null); // 'privacy' | 'help' | null

  return (
    <>
      <footer className="bg-navy-900 text-slate-300 border-t border-navy-800">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <Logo light />
              <p className="mt-4 text-sm text-slate-400 leading-relaxed">
                A transparent digital grievance redressal platform connecting rural citizens directly with their Gram
                Panchayat administration for faster civic resolution.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Citizen Services</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/submit" className="hover:text-white transition-colors">
                    Register a Complaint
                  </Link>
                </li>
                <li>
                  <Link to="/track" className="hover:text-white transition-colors">
                    Track Complaint Status
                  </Link>
                </li>
                <li>
                  <Link to="/map" className="hover:text-white transition-colors">
                    Public Issue Map
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-white transition-colors">
                    Citizen Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Governance & Help</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <button
                    onClick={() => setModal('privacy')}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4 text-civic-500" /> Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setModal('help')}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <HelpCircle className="h-4 w-4 text-sky-400" /> Help Center & FAQs
                  </button>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    System Overview & Architecture
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-white transition-colors">
                    Staff & Admin / Officer Login
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Gram Panchayat Office</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 text-civic-500 shrink-0" />
                  <span>Kallur Gram Panchayat Bhavan, Main Road, Taluk HQ – 561203</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-civic-500 shrink-0" />
                  <span>+91 1800-425-8899 (Toll Free)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-civic-500 shrink-0" />
                  <span>helpdesk@gramconnect.in</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-navy-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} GramConnect – Digital Gram Panchayat Initiative. All rights reserved.</p>
            <p>Built for transparent rural civic governance • Supports English & ಕನ್ನಡ</p>
          </div>
        </div>
      </footer>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-elevated dark:bg-slate-900 dark:border dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <h3 className="text-lg font-bold text-navy-800 dark:text-white">
                {modal === 'privacy' ? 'Citizen Privacy Policy' : 'GramConnect Help Center'}
              </h3>
              <button
                onClick={() => setModal(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {modal === 'privacy' ? (
                <>
                  <p>
                    <strong>1. Zero Public PII Exposure:</strong> Citizen names, mobile numbers, and exact home
                    addresses are never exposed on the public complaint feed or public village map.
                  </p>
                  <p>
                    <strong>2. Approximate Public Mapping:</strong> Public map markers apply deterministic privacy
                    offsetting so civic issues are visible by ward without compromising household privacy.
                  </p>
                  <p>
                    <strong>3. Anonymous Filing:</strong> Citizens can opt to submit sensitive complaints anonymously,
                    hiding their identity from public logs.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>How do I submit a complaint?</strong> Register or sign in with your citizen account, click
                    "Register Complaint", select category/ward, drop a pin on the map, and submit.
                  </p>
                  <p>
                    <strong>How do I track my issue?</strong> Copy your unique Complaint ID (e.g.,{' '}
                    <code>GPC-2026-0001</code>) and enter it on the Track Complaint page.
                  </p>
                  <p>
                    <strong>What if an issue returns after resolution?</strong> Open your Citizen Dashboard and click
                    "Reopen Complaint" on any resolved grievance.
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setModal(null)}
                className="rounded-xl bg-navy-800 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
