import Link from "next/link";
import { Scale } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Scale className="h-4 w-4" />
              </span>
              <span>AdvoFinder</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              Find. Ask. Connect. Connecting the public with verified lawyers and
              trusted legal guidance.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Platform</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/lawyers" className="hover:text-foreground transition-colors">
                  Find a Lawyer
                </Link>
              </li>
              <li>
                <Link href="/questions" className="hover:text-foreground transition-colors">
                  Legal Q&A
                </Link>
              </li>
              <li>
                <Link href="/blogs" className="hover:text-foreground transition-colors">
                  Legal Guides
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Account</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/login" className="hover:text-foreground transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-foreground transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} AdvoFinder. All rights reserved.
        </div>
      </div>
    </footer>
  );
}