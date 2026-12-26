'use client';
import Link from 'next/link';
import Image from 'next/image';
import {usePathname,useRouter} from 'next/navigation';
import {BookOpen,LayoutDashboard,ChartNoAxesColumnIncreasing,Bookmark,Sun,Moon,Menu,X,Terminal,Search,ChevronRight,ClipboardCheck,Headset,Network,MessagesSquare,BrainCircuit,LibraryBig,LogIn,LogOut,Trophy} from 'lucide-react';
import {useEffect,useState} from 'react';
import {useProgress} from './provider';
const groups=[
 ['CAREER',[['/','Dashboard',LayoutDashboard],['/missions','Service Desk Queue',Headset],['/career','Career Record',Trophy]]],
 ['LEARN',[['/learn','Learning Hub',BookOpen],['/knowledge','Knowledge Base',LibraryBig],['/saved','Bookmarks',Bookmark]]],
 ['REVISION & PRACTICE',[['/practice','Interview Practice',ClipboardCheck],['/troubleshoot','Troubleshooting',Network],['/tickets','Ticket Lab',Headset],['/terminal','Command Terminal',Terminal],['/interview','Mock Interview',MessagesSquare],['/tutor','Technical Tutor',BrainCircuit]]],
 ['TRACK',[['/progress','My Progress',ChartNoAxesColumnIncreasing]]]
];
export default function Shell({children}){
 const pathname=usePathname(),router=useRouter(),[open,setOpen]=useState(false),[search,setSearch]=useState(''),[authError,setAuthError]=useState(''),[loggingOut,setLoggingOut]=useState(false);
 const {state,user,ready,dispatch,warning,syncing,signOut}=useProgress();
 useEffect(()=>{if(!open)return;const close=e=>{if(e.key==='Escape')setOpen(false)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[open]);
 function handleSearch(e){e.preventDefault();if(search.trim()){router.push('/learn?q='+encodeURIComponent(search.trim()));setOpen(false);setSearch('')}}
 async function logout(){setLoggingOut(true);setAuthError('');try{await signOut();router.replace('/');setOpen(false)}catch(e){setAuthError(e.message)}finally{setLoggingOut(false)}}
 const current=groups.flatMap(g=>g[1]).find(([href])=>href==='/'?pathname==='/':pathname===href||pathname.startsWith(href+'/'))?.[1]||(pathname==='/signup'?'Create account':'Sign in');
 return <div className="app-shell">{open&&<button className="overlay" onClick={()=>setOpen(false)} aria-label="Close navigation"/>}
 <aside className={'sidebar '+(open?'sidebar-open':'')}><Link href="/" className="brand" onClick={()=>setOpen(false)}><Image src="/logo.png" width={43} height={43} alt="SupportLAB logo" priority/><span>Support<span className="brand-accent">LAB</span><small>IT career simulator</small></span></Link>
 <nav aria-label="Main navigation" className="workspace-nav">{groups.map(([label,links])=><div key={label}><div className="nav-label">{label}</div>{links.map(([href,label,Icon])=>{const active=href==='/'?pathname==='/':pathname===href||pathname.startsWith(href+'/');return <Link key={href} href={href} className={'nav-link '+(active?'active':'')} aria-current={active?'page':undefined} onClick={()=>setOpen(false)}><Icon size={18}/>{label}</Link>})}</div>)}</nav>
 <div className="sidebar-bottom">{user?<><div className="account-summary"><div className="profile-mark">{user.name.slice(0,2).toUpperCase()}</div><div><strong>{user.name}</strong><small>{syncing?'Syncing…':'Account workspace'}</small></div></div><button className="theme-btn" onClick={logout} disabled={loggingOut}><LogOut size={17}/> {loggingOut?'Signing out…':'Sign out'}</button></>:<div className="guest-actions"><Link className="primary-button" href="/signup" onClick={()=>setOpen(false)}>Create account</Link><Link className="theme-btn" href="/signin" onClick={()=>setOpen(false)}><LogIn size={18}/> Sign in</Link></div>}<button className="theme-btn" disabled={!ready} onClick={()=>dispatch({type:'theme',value:state.theme==='dark'?'light':'dark'})}>{state.theme==='dark'?<Sun size={18}/>:<Moon size={18}/>} {state.theme==='dark'?'Light appearance':'Dark appearance'}</button></div></aside>
 <div className="main-shell"><header className="topbar"><button className="mobile-toggle" onClick={()=>setOpen(!open)} aria-label={open?'Close menu':'Open menu'} aria-expanded={open}>{open?<X/>:<Menu/>}</button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={15}/><strong>{current}</strong></div><form className="header-search" onSubmit={handleSearch}><Search size={17}/><input aria-label="Search topics" placeholder="Search topics..." value={search} onChange={e=>setSearch(e.target.value)}/></form>{user?<span className="profile-mark" title={user.name}>{user.name.slice(0,2).toUpperCase()}</span>:<Link className="header-signin" href="/signin">Sign in</Link>}</header>
 <main id="main-content" className="main-content">{(warning||authError)&&<div role="status" className="notice">{authError||warning}</div>}{children}<footer>SupportLAB · {user?'Account progress syncs to your workspace.':'Guest progress stays on this browser.'}</footer></main></div></div>
}
