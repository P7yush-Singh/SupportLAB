import Library from '../../components/library';
import {categories} from '../../lib/topics.js';
export const metadata={title:'Learning Hub'};
export default async function Page({searchParams}){const p=await searchParams;const q=typeof p.q==='string'?p.q.slice(0,200):'';const c=categories.some(x=>x.id===p.category)?p.category:'all';return <Library key={q+'|'+c} initialQuery={q} initialCategory={c}/>}
