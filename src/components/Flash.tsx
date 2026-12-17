export default function Flash({ ok, err }: { ok?: string; err?: string }) {
  if (err) return <p className="error-box" role="alert">{err}</p>;
  if (ok) return <p className="ok-box" role="status">{ok}</p>;
  return null;
}
