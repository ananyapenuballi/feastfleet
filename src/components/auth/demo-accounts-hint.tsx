/** Collapsible demo sign-in hints for portfolio / local testing */
export function DemoAccountsHint() {
  return (
    <details id="demo-accounts" className="rounded-lg border bg-muted/30 px-4 py-3 text-left text-sm">
      <summary className="cursor-pointer font-medium text-foreground">
        Demo accounts (local / portfolio)
      </summary>
      <p className="mt-3 text-muted-foreground">
        After <code className="rounded bg-muted px-1 py-0.5 text-xs">npm run db:seed</code>, all seeded users
        share password{" "}
        <span className="font-mono text-xs text-foreground">DemoPass123!</span>
      </p>
      <ul className="mt-3 list-inside list-disc space-y-1 text-muted-foreground">
        <li>
          Customer: <span className="font-mono text-xs text-foreground">alice@demo.feastfleet.app</span>
        </li>
        <li>
          Admin: <span className="font-mono text-xs text-foreground">admin@demo.feastfleet.app</span>
        </li>
        <li>
          Driver: <span className="font-mono text-xs text-foreground">driver@demo.feastfleet.app</span>
        </li>
        <li>
          Restaurant: <span className="font-mono text-xs text-foreground">owner.{'{slug}'}</span>@demo.feastfleet.app
          (see README for each slug)
        </li>
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">
        Full account table and setup steps are in <code className="rounded bg-muted px-1">README.md</code> at the
        project root.
      </p>
    </details>
  );
}
