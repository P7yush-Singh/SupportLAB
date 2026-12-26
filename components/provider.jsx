'use client';
import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState} from 'react';
import {KEY,initialState,normalizeState,reduceProgress} from '../lib/progress.js';
const Context=createContext(null);
async function api(path,data){
 const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store'});
 const json=await res.json();
 if(!res.ok)throw new Error(json.error||'Request failed.');
 return json;
}
export function ProgressProvider({children}){
 const [state,setState]=useState(initialState),[user,setUser]=useState(null),[ready,setReady]=useState(false),[warning,setWarning]=useState(''),[syncing,setSyncing]=useState(false);
 const userRef=useRef(null),queue=useRef(Promise.resolve()),current=useRef(initialState),pending=useRef(0);
 const replace=useCallback(value=>{const n=normalizeState(value);current.current=n;setState(n)},[]);
 const loadGuest=useCallback(()=>{try{return normalizeState(JSON.parse(localStorage.getItem(KEY)))}catch{return initialState}},[]);
 useEffect(()=>{
  let active=true;
  (async()=>{
   let session=null;
   try{const r=await fetch('/api/auth/session',{cache:'no-store'});if(r.ok)session=await r.json();else if(active)setWarning('Account service is unavailable. Guest mode remains available.');}
   catch{if(active)setWarning('Account service is unavailable. Guest mode remains available.')}
   if(!active)return;
   if(session?.user){userRef.current=session.user;setUser(session.user);replace(session.progress)}else replace(loadGuest());
   setReady(true);
  })();
  const onStorage=e=>{if(e.key===KEY&&!userRef.current)replace(loadGuest())};
  window.addEventListener('storage',onStorage);return()=>{active=false;window.removeEventListener('storage',onStorage)};
 },[loadGuest,replace]);
 useEffect(()=>{
  if(!ready)return;
  document.documentElement.dataset.theme=state.theme;
  if(!user){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{queueMicrotask(()=>setWarning('Browser storage is unavailable. Guest progress will not persist.'))}}
 },[state,user,ready]);
 const dispatch=useCallback(action=>{
  if(!userRef.current){replace(reduceProgress(current.current,action));return Promise.resolve(true)}
  const id=userRef.current.id;pending.current++;setSyncing(true);
  const job=queue.current.then(async()=>{
   if(userRef.current?.id!==id)return false;
   try{const data=await api('/api/progress',action);if(userRef.current?.id===id){replace(data.progress);setWarning('')}return true}
   catch(error){setWarning(error.message+' This action was not saved. Please try again.');return false}
  }).finally(()=>{pending.current--;if(pending.current===0)setSyncing(false)});
  queue.current=job.then(()=>{},()=>{});return job
 },[replace]);
 const authenticate=useCallback(async(mode,data)=>{
  const result=await api('/api/auth/'+mode,data);
  await queue.current;userRef.current=result.user;setUser(result.user);replace(result.progress);setWarning('');return result.user;
 },[replace]);
 const signOut=useCallback(async()=>{
  await queue.current;
  await api('/api/auth/signout',{});
  userRef.current=null;setUser(null);replace(loadGuest());setWarning('');
 },[loadGuest,replace]);
 const value=useMemo(()=>({state,user,ready,dispatch,warning,syncing,authenticate,signOut}),[state,user,ready,dispatch,warning,syncing,authenticate,signOut]);
 return <Context.Provider value={value}>{children}</Context.Provider>
}
export function useProgress(){return useContext(Context)}
