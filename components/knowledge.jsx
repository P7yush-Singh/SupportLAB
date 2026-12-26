'use client';
import {useState} from 'react';
import Link from 'next/link';
import {Search,BookOpen,ArrowRight} from 'lucide-react';
import {topics,searchTopics,getCategory} from '../lib/topics.js';
import {LabHeader} from './lab-ui';
export default function Knowledge(){
 const [query,setQuery]=useState(''),[open,setOpen]=useState('');
 const matches=searchTopics({query});
 return <><LabHeader title="IT Knowledge Base" description="Find actionable troubleshooting articles, common symptoms and approved diagnostic steps."/><label className="search-field"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search knowledge articles" placeholder="Search a symptom, command, or technology"/></label><div className="panel">{matches.length?matches.map(t=><div key={t.slug} className="kb-entry"><button className="plain-button kb-title" onClick={()=>setOpen(open===t.slug?'':t.slug)} aria-expanded={open===t.slug}><BookOpen size={19}/><span><strong>{t.title}</strong><small>{getCategory(t.category)?.name} · {t.minutes} min</small></span><ArrowRight size={19}/></button>{open===t.slug&&<div className="kb-body"><h3>Common symptoms</h3><ul>{t.symptoms.map(s=><li key={s}>{s}</li>)}</ul><h3>Diagnostic workflow</h3><ol>{t.steps.map(s=><li key={s}>{s}</li>)}</ol><p className="muted">{t.revision}</p><Link className="text-link" href={'/learn/'+t.slug}>Read full lesson <ArrowRight size={16}/></Link></div>}</div>):<div className="empty-state"><BookOpen size={28}/><h2>No matching articles</h2><button className="secondary-button" onClick={()=>setQuery('')}>Clear search</button></div>}</div></>
}
