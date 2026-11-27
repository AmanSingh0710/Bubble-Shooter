import Link from "next/link";

export default function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Bubble Shooter home">
      <span className="brand-mark"><i /><i /><i /></span>
      <span>Bubble<span className="brand-light"> Shooter</span></span>
    </Link>
  );
}
