import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo, Wordmark } from "./Logo";
import { Button } from "./ui/button";

export function Navbar({ tone = "auto" }: { tone?: "auto" | "light" }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isLanding = location.pathname === "/" && tone === "auto";
  const overBlueHero = isLanding && !isScrolled;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    if (location.pathname !== "/") {
      navigate(`/#${id}`);
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,padding,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          overBlueHero
            ? "py-4 bg-transparent border-b border-transparent"
            : "py-3 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_12px_rgba(11,18,32,0.04)]"
        }`}
      >
        <div className="container mx-auto px-6 max-w-6xl flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 hover:opacity-90 transition-opacity"
          >
            <Logo
              className="w-8 h-8"
              tone={overBlueHero ? "light" : "brand"}
            />
            <Wordmark
              className="text-[17px]"
              tone={overBlueHero ? "light" : "dark"}
            />
          </Link>

          <div className="hidden md:flex items-center gap-7">
            <button
              type="button"
              onClick={() => scrollToSection("how-it-works")}
              className={`text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                overBlueHero
                  ? "text-white/85 hover:text-white"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("live-classroom")}
              className={`text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                overBlueHero
                  ? "text-white/85 hover:text-white"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Live room
            </button>
            <Link
              to="/help"
              className={`text-sm font-medium transition-colors whitespace-nowrap ${
                overBlueHero
                  ? "text-white/85 hover:text-white"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Help
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Link
              to="/login"
              className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                overBlueHero
                  ? "text-white/90 hover:text-white hover:bg-white/10"
                  : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
              }`}
            >
              Log in
            </Link>
            <Button
              asChild
              variant={overBlueHero ? "surface" : "default"}
              size="pill-sm"
            >
              <Link to="/signup">Start swapping free</Link>
            </Button>
          </div>

          <button
            type="button"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            className={`md:hidden p-2 rounded-lg transition-colors ${
              overBlueHero
                ? "text-white hover:bg-white/15"
                : "text-slate-900 hover:bg-slate-100"
            }`}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {isMobileMenuOpen && (
        <div className="fixed inset-x-0 top-[61px] z-40 bg-white border-b border-slate-200 px-6 py-5 shadow-xl md:hidden t-panel">
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => scrollToSection("how-it-works")}
              className="text-left py-2 text-sm font-medium text-slate-700 hover:text-slate-950"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("live-classroom")}
              className="text-left py-2 text-sm font-medium text-slate-700 hover:text-slate-950"
            >
              Live room
            </button>
            <Link
              to="/help"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-2 text-sm font-medium text-slate-700 hover:text-slate-950"
            >
              Help
            </Link>
            <div className="pt-3 mt-1 border-t border-slate-200 flex items-center gap-3">
              <Button asChild variant="outline" className="flex-1">
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                  Log in
                </Link>
              </Button>
              <Button asChild variant="default" className="flex-1">
                <Link to="/signup" onClick={() => setIsMobileMenuOpen(false)}>
                  Start swapping free
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
