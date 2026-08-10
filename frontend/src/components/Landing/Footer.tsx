import { FaTwitter, FaGithub, FaLinkedin } from "react-icons/fa";
import { Separator } from "@/components/ui/separator";

export default function Footer() {
  return (
    <footer className="w-full border-t bg-gradient-to-b from-background to-muted/40 mt-50">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left section */}
        <div className="flex flex-col items-center md:items-start gap-2">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            🛡️ Shield
          </h3>
          <p className="text-sm text-muted-foreground text-center md:text-left max-w-sm">
            Your AI-powered companion that keeps emails, links, and ads safe
            from phishing, scams, and online threats.
          </p>
        </div>

        {/* Middle section */}
        <div className="flex flex-col md:flex-row items-center gap-6">
          <a
            href="/about"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            About
          </a>
          <a
            href="/features"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Features
          </a>
          <a
            href="/blog"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Blog
          </a>
          <a
            href="/contact"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Contact
          </a>
        </div>

        {/* Right section (socials) */}
        <div className="flex items-center gap-4">
          <a
            href="https://twitter.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <FaTwitter size={18} />
          </a>
          <a
            href="https://github.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <FaGithub size={18} />
          </a>
          <a
            href="https://linkedin.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <FaLinkedin size={18} />
          </a>
        </div>
      </div>

      <Separator className="opacity-50" />

      {/* Bottom copyright */}
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row justify-between items-center text-xs text-muted-foreground">
        <p>© {new Date().getFullYear()} Shield. All rights reserved.</p>
        <p className="mt-2 sm:mt-0">
          Built with ❤️ by{" "}
          <span className="font-medium text-foreground">Team Shield</span>
        </p>
      </div>
    </footer>
  );
}
