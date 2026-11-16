import Link from "next/link";
export default function NotFound() {
  return (
    <div className="empty-state">
      <p className="eyebrow">A LITTLE DETOUR</p>
      <h1>This corner is still a daydream.</h1>
      <Link href="/" className="primary-button">
        Find your way home
      </Link>
    </div>
  );
}
