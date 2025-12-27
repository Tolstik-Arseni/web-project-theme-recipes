interface ProtectedPlaceholderProps {
  title: string;
  body?: string;
  details?: string;
}

export function ProtectedPlaceholder({ title, body, details }: ProtectedPlaceholderProps) {
  return (
    <main className="placeholder-card">
      <h1>{title}</h1>
      {body ? <p>{body}</p> : null}
      {details ? <p className="placeholder-note">{details}</p> : null}
    </main>
  );
}
