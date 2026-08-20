import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export default function NotFound() {
  return (
    <main className="not-found">
      <span><FileText size={28} /></span>
      <h1>Nie znaleziono wyceny</h1>
      <p>Projekt nie istnieje albo jego <code>output/estimate.json</code> nie przechodzi walidacji.</p>
      <Link href="/"><ArrowLeft size={15} /> Wróć do przeglądu</Link>
    </main>
  );
}
