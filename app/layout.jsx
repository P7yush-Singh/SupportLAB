import './globals.css';
import {ProgressProvider} from '../components/provider';
import Shell from '../components/shell';
export const metadata={title:{default:'SupportLAB | IT Training Workspace',template:'%s | SupportLAB'},description:'Learn IT support concepts, troubleshoot with confidence and prepare for service desk and desktop support roles.'};
export default function RootLayout({children}){return <html lang="en" suppressHydrationWarning><body><a className="skip-link" href="#main-content">Skip to content</a><ProgressProvider><Shell>{children}</Shell></ProgressProvider></body></html>}
