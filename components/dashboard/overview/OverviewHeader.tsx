/** Renders from the session only (no DB call), so it shows instantly. */
export default function OverviewHeader({
  name,
  children,
}: {
  name: string;
  /** Slot for streamed content such as the post chips */
  children?: React.ReactNode;
}) {
  return (
    <header className="space-y-3">
      <h1 className="text-2xl font-bold text-(--text-primary) sm:text-3xl">
        Salam, {name.split(" ")[0]}
      </h1>
      {children}
    </header>
  );
}