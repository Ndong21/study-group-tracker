import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="narrow">
      <h1>Page not found</h1>
      <p className="lede">That page or study session doesn’t exist, or you don’t have access to it.</p>
      <Link className="text-link" href="/">Go to the home screen</Link>
    </div>
  );
}
