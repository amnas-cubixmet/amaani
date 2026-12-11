import Link from 'next/link';
import './trading-home.css';
export default function NotFound(){return <main className="th-home"><div className="th-wrap th-section"><h1>Page not found</h1><p>The page may have moved or the address may be incorrect.</p><div className="th-actions"><Link className="th-btn th-primary" href="/">Return to AMAANI</Link><Link className="th-btn th-outline" href="/products">Browse products</Link></div></div></main>}
