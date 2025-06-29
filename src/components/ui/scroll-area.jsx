export function ScrollArea({ children, className = "" }) {
  return (
    <div className={`overflow-y-auto max-h-64 pr-2 ${className}`}>
      {children}
    </div>
  );
}
