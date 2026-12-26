'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { KEY, initialState, normalizeState, reduceProgress } from '../lib/progress.js';
const Context=createContext(null);
export function ProgressProvider({children}){
 const [state,setState]=useState(initialState);
 const [ready,setReady]=useState(false);
 const [warning,setWarning]=useState('');
 useEffect(()=>{
  let active=true;
  // Read browser-only storage after hydration, without changing the server markup.
  queueMicrotask(()=>{
   if(!active)return;
   try { const raw=localStorage.getItem(KEY); if(raw) setState(normalizeState(JSON.parse(raw))); }
   catch {setWarning('Saved progress could not be read. You can still use the learning hub.');}
   setReady(true);
  });
  const onStorage=e=>{if(e.key===KEY){try{setState(normalizeState(JSON.parse(e.newValue)));}catch{setWarning('Saved progress could not be read.');}}};
  window.addEventListener('storage',onStorage); return ()=>{active=false;window.removeEventListener('storage',onStorage)};
 },[]);
 useEffect(()=>{
  if(!ready)return;
  document.documentElement.dataset.theme=state.theme;
  try{localStorage.setItem(KEY,JSON.stringify(state));}
  catch{queueMicrotask(()=>setWarning('Local storage is unavailable. Changes will not persist after refresh.'));}
 },[state,ready]);
 const dispatch=useCallback(action=>setState(s=>reduceProgress(s,action)),[]);
 return <Context.Provider value={{state,ready,dispatch,warning}}>{children}</Context.Provider>;
}
export function useProgress(){return useContext(Context);}
