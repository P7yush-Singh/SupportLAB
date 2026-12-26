'use client';
import {useState} from 'react';
import {Lock,Headset} from 'lucide-react';
import {useProgress} from './provider';
import {MissionCard} from './career-dashboard';
import {missions,tierInfo} from '../lib/mission-data.js';
import {missionUnlocked} from '../lib/mission-engine.js';
export default function MissionQueue(){
 const {state,ready}=useProgress(),[filter,setFilter]=useState('All'),career=state.career;
 const visible=m=>filter==='All'||(filter==='Completed'&&career.best[m.id])||(filter==='Locked'&&!missionUnlocked(career,m))||(filter==='Available'&&!career.best[m.id]&&missionUnlocked(career,m));
 return <><div className="page-heading"><div><div className="eyebrow">SHIFT WORKSPACE</div><h1>Service desk queue</h1><p>Resolve or escalate simulated workplace incidents. XP is earned only by closing a case correctly.</p></div><span className="queue-count"><Headset size={18}/> {missions.length} training tickets</span></div><div className="mission-filter" aria-label="Filter tickets">{['All','Available','Completed','Locked'].map(value=><button key={value} className={filter===value?'selected':''} aria-pressed={filter===value} onClick={()=>setFilter(value)}>{value}</button>)}</div>{ready&&Object.entries(tierInfo).map(([n,t])=>{const shown=missions.filter(m=>m.tier===Number(n)&&visible(m));return !!shown.length&&<section key={n}><div className="section-heading"><div><h2>Rotation {n} · {t.name}</h2><p>{t.description}</p></div>{Number(n)>1&&<span className="micro"><Lock size={13} style={{display:'inline',verticalAlign:'middle'}}/> Unlock at {t.need} completions</span>}</div><div className="mission-grid">{shown.map(m=><MissionCard mission={m} key={m.id} career={career}/>)}</div></section>})}{ready&&!missions.some(visible)&&<div className="panel empty-inline"><Headset size={30}/><h3>No tickets match this filter.</h3><button className="secondary-button" onClick={()=>setFilter('All')}>Show all tickets</button></div>}{!ready&&<p className="muted">Loading your shift…</p>}</>
}
