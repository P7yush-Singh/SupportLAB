'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {LockKeyhole,ArrowRight,Eye,EyeOff} from 'lucide-react';
import {useProgress} from './provider';
export default function AuthForm({mode}){
 const signup=mode==='signup',router=useRouter(),{authenticate,user,ready}=useProgress();
 const [name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(e){e.preventDefault();setBusy(true);setError('');try{await authenticate(mode,signup?{name,email,password}:{email,password});router.replace('/');router.refresh()}catch(err){setError(err.message)}finally{setBusy(false)}}
 if(ready&&user)return <div className="panel auth-panel"><h1>You’re signed in</h1><p>Welcome, {user.name}.</p><Link className="primary-button" href="/">Open dashboard</Link></div>;
 return <div className="auth-wrap"><div className="auth-panel panel"><Image src="/logo.png" width={64} height={64} alt="SupportLAB logo"/><h1>{signup?'Create your account':'Welcome back'}</h1><p className="muted">{signup?'Save your training progress across devices.':'Sign in to continue your IT training journey.'}</p>
 <form onSubmit={submit} className="auth-form">{signup&&<label>Full name<input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} minLength={2} maxLength={60} required placeholder="Your name"/></label>}
 <label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254} placeholder="you@example.com"/></label><label>Password<div className="password-field"><input aria-label="Password" type={show?'text':'password'} autoComplete={signup?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} required minLength={signup?8:1} maxLength={72} placeholder={signup?'At least 8 characters':'Your password'}/><button type="button" className="icon-button" onClick={()=>setShow(!show)} aria-label={show?'Hide password':'Show password'}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>
 {error&&<p role="alert" className="form-error">{error}</p>}
 <button className="primary-button" disabled={!ready||busy} type="submit">{busy?'Please wait…':signup?'Create account':'Sign in'}<ArrowRight size={18}/></button></form>
 <p className="muted">{signup?'Already registered?':'New to SupportLAB?'} <Link className="text-link" href={signup?'/signin':'/signup'}>{signup?'Sign in':'Create account'}</Link></p><Link className="text-link" href="/">Continue as guest</Link><div className="auth-security"><LockKeyhole size={16}/> Passwords are hashed. Account progress is separate from guest progress.</div></div></div>
}
