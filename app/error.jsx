'use client';
export default function Error({reset}){return <div className="empty-state" role="alert"><h1>Something went wrong</h1><p>Try loading this page again.</p><button className="primary-button" onClick={reset}>Try again</button></div>}
