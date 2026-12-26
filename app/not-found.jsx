import Link from 'next/link';
export default function NotFound(){return <div className="empty-state"><h1>Topic not found</h1><p>This lesson may not exist.</p><Link className="primary-button" href="/learn">Back to Learning Hub</Link></div>}
