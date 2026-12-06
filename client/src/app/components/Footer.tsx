import React from "react";
import { Link } from "react-router-dom";
import { Github } from "lucide-react";
import { Logo, Wordmark } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 text-slate-500 py-12 text-sm">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b border-slate-100">
          <Link to="/" className="flex items-center gap-2.5">
            <Logo className="w-7 h-7" tone="brand" />
            <Wordmark className="text-base" tone="dark" />
          </Link>

          <div className="flex gap-6 flex-wrap text-slate-600 text-sm">
            <Link to="/help" className="hover:text-slate-950 transition-colors">
              Help Center
            </Link>
            <Link to="/safety" className="hover:text-slate-950 transition-colors">
              Safety
            </Link>
            <Link to="/privacy" className="hover:text-slate-950 transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-slate-950 transition-colors">
              Terms of Service
            </Link>
          </div>

          <a
            href="https://github.com/Enthusiast-AD/Peer-to-peer-Barter-system"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Peersy on GitHub"
            className="text-slate-500 hover:text-slate-950 transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Peersy. Peer-to-peer skill exchange for learners.</p>
          <p>Live sessions run over encrypted browser video rooms.</p>
        </div>
      </div>
    </footer>
  );
}
