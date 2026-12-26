'use client';
import {useId} from 'react';
import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
export function LabHeader({title,description,children}){return <div className="page-heading"><div><h1>{title}</h1><p>{description}</p></div>{children}</div>}
export function Field({label,value,onChange,options,disabled=false,placeholder='Choose an option'}){return <label className="lab-field">{label}<select aria-label={label} disabled={disabled} value={value} onChange={e=>onChange(e.target.value)}><option value="">{placeholder}</option>{options.map((o,i)=>typeof o==='string'?<option key={o} value={o}>{o}</option>:<option key={o.value??i} value={o.value}>{o.label}</option>)}</select></label>}
export function Choice({options,value,onChange,disabled=false,review=false,correct}){const id=useId();return <div className="choice-grid" role="radiogroup" aria-label="Answer choices">{options.map((option,i)=><label key={option} className={'choice '+(value===i?'chosen ':'')+(review&&correct===i?'correct-choice ':'')+(review&&value===i&&i!==correct?'wrong-choice':'')}><input type="radio" name={id} checked={value===i} onChange={()=>onChange(i)} disabled={disabled}/><span className="choice-letter">{String.fromCharCode(65+i)}</span><span>{option}</span></label>)}</div>}
export function Related({topic}){return <Link className="text-link" href={'/learn/'+topic}>Review learning topic <ArrowRight size={16}/></Link>}
export const attemptId=()=>crypto.randomUUID();
