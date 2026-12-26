'use client';
import Link from 'next/link';
import {usePathname,useRouter} from 'next/navigation';
import {BookOpen,LayoutDashboard,ChartNoAxesColumnIncreasing,Bookmark,Sun,Moon,Menu,X,Terminal,Search,ChevronRight} from 'lucide-react';
import {useEffect,useState} from 'react';
import {useProgress} from './provider';
const nav=[['/','Dashboard',LayoutDashboard],['/learn','Learning Hub',BookOpen],['/saved','Bookmarks',Bookmark],['/progress','My Progress',ChartNoAxesColumnIncreasing]];
export default function Shell({children}){
 const pathname=usePathname(), router=useRouter(), [open,setOpen]=useState(false),[search,setSearch]=useState('');
 const {state,ready,dispatch,warning}=useProgress();
 useEffect(()=>{if(!open)return;const close=e=>{if(e.key==='Escape')setOpen(false)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[open]);
 function handleSearch(e){e.preventDefault();if(search.trim()){router.push('/learn?q='+encodeURIComponent(search.trim()));setOpen(false);setSearch('');}}
 return <div className="app-shell">
 {open&&<button className="overlay" onClick={()=>setOpen(false)} aria-label="Close navigation"/>}
 <aside className={'sidebar '+(open?'sidebar-open':'')}>
 <Link href="/" className="brand" onClick={()=>setOpen(false)}><span className="brand-mark"><Terminal size={23}/></span><span>Support<span className="brand-accent">LAB</span><small>IT training workspace</small></span></Link>
 <div className="nav-label">WORKSPACE</div><nav aria-label="Main navigation">{nav.map(([href,label,Icon])=>{const active=href==='/'?pathname==='/':pathname.startsWith(href);return <Link key={href} href={href} className={'nav-link '+(active?'active':'')} aria-current={active?'page':undefined} onClick={()=>setOpen(false)}><Icon size={19}/>{label}</Link>})}</nav>
 <div className="sidebar-bottom"><div className="version-card"><span className="version-dot"/> Foundation V1 <p>Learn at your own pace.</p></div><button className="theme-btn" disabled={!ready} onClick={()=>dispatch({type:'theme',value:state.theme==='dark'?'light':'dark'})}>{state.theme==='dark'?<Sun size={18}/>:<Moon size={18}/>} {state.theme==='dark'?'Light appearance':'Dark appearance'}</button></div>
 </aside>
 <div className="main-shell"><header className="topbar"><button className="mobile-toggle" onClick={()=>setOpen(!open)} aria-label={open?'Close menu':'Open menu'} aria-expanded={open}>{open?<X/>:<Menu/>}</button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={15}/><strong>{pathname.startsWith('/learn')?'Learning Hub':pathname==='/saved'?'Bookmarks':pathname==='/progress'?'My Progress':'Dashboard'}</strong></div><form className="header-search" onSubmit={handleSearch}><Search size={17}/><input aria-label="Search topics" placeholder="Search topics..." value={search} onChange={e=>setSearch(e.target.value)}/></form><span className="profile-mark" title="Local learner">SL</span></header>
 <main id="main-content" className="main-content">{warning&&<div role="status" className="notice">{warning}</div>}{children}<footer>SupportLAB · Personal learning workspace · Progress stays on this browser.</footer></main></div>
 </div>
}
