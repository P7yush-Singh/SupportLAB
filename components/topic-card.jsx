'use client';
import Link from 'next/link';
import {Bookmark,ArrowUpRight,Clock3,CheckCircle2} from 'lucide-react';
import {useProgress} from './provider';
import {getCategory} from '../lib/topics.js';
import {CategoryIcon} from './icons';
export function TopicCard({topic}){const {state,dispatch,ready}=useProgress(),category=getCategory(topic.category),saved=state.bookmarks.includes(topic.slug),done=state.completed.includes(topic.slug);return <article className="topic-card"><div className="card-top"><CategoryIcon category={category}/><button className={'icon-button '+(saved?'is-saved':'')} aria-label={saved?'Remove bookmark':'Bookmark '+topic.title} aria-pressed={saved} disabled={!ready} onClick={()=>dispatch({type:'bookmark',slug:topic.slug})}><Bookmark size={19} fill={saved?'currentColor':'none'}/></button></div><div className="topic-meta">{category.name}</div><Link className="topic-title" href={'/learn/'+topic.slug}>{topic.title}</Link><p className="muted">{topic.summary}</p><div className="topic-footer"><span className="pill">{topic.difficulty}</span><span className="time"><Clock3 size={14}/>{topic.minutes} min</span>{done&&<CheckCircle2 size={18} className="complete-icon"/>}<Link className="card-arrow" aria-label={'Read '+topic.title} href={'/learn/'+topic.slug}><ArrowUpRight size={18}/></Link></div></article>}
