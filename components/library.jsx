'use client';
import {useState} from 'react';
import {Search,SlidersHorizontal,Bookmark,BookOpen,X} from 'lucide-react';
import {categories,searchTopics} from '../lib/topics.js';
import {useProgress} from './provider';
import {TopicCard} from './topic-card';
import Link from 'next/link';
export default function Library({initialQuery='',initialCategory='all',savedOnly=false}){
 const {state,ready}=useProgress(),[query,setQuery]=useState(initialQuery),[category,setCategory]=useState(initialCategory),[difficulty,setDifficulty]=useState('all'),[status,setStatus]=useState('all');
 const filtered=searchTopics({query,category,difficulty,status:savedOnly?'saved':status,bookmarks:state.bookmarks,completed:state.completed});
 const clear=()=>{setQuery('');setCategory('all');setDifficulty('all');setStatus('all')};
 return <><div className="page-heading"><div><div className="eyebrow">{savedOnly?'YOUR COLLECTION':'KNOWLEDGE LIBRARY'}</div><h1>{savedOnly?'Bookmarked topics':'Learning Hub'}</h1><p>{savedOnly?'Revisit the lessons you have saved for revision.':'Explore structured, practical lessons across the core IT support domains.'}</p></div></div>
 <div className="filter-panel"><label className="search-field"><Search size={20}/><input aria-label="Search lessons" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search concepts, tools or topics..."/>{query&&<button className="icon-button" onClick={()=>setQuery('')} aria-label="Clear search"><X size={17}/></button>}</label><div className="filter-row"><SlidersHorizontal size={18}/><label><span>Category</span><select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">All categories</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label><span>Difficulty</span><select value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option value="all">All levels</option><option>Foundational</option><option>Intermediate</option></select></label>{!savedOnly&&<label><span>Status</span><select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All topics</option><option value="remaining">Not completed</option><option value="completed">Completed</option><option value="saved">Bookmarked</option></select></label>}<button className="reset-filter" onClick={clear}>Reset filters</button></div></div>
 <div className="section-heading"><h2>{ready?filtered.length:'…'} {filtered.length===1?'topic':'topics'}</h2><span className="micro">Starter curriculum · {categories.length} categories</span></div>
 {filtered.length?<div className="topic-grid">{filtered.map(topic=><TopicCard key={topic.slug} topic={topic}/>)}</div>:<div className="empty-state">{savedOnly?<Bookmark size={36}/>:<BookOpen size={36}/>}<h2>{!ready?'Loading your library…':savedOnly&&!state.bookmarks.length?'No saved topics yet':'No matching topics'}</h2><p>{savedOnly&&!state.bookmarks.length?'Bookmark a topic to keep it handy.':'Try another search or reset your filters.'}</p>{savedOnly&&!state.bookmarks.length?<Link className="primary-button" href="/learn">Browse lessons</Link>:<button className="secondary-button" onClick={clear}>Clear all filters</button>}</div>}
 </>;
}
