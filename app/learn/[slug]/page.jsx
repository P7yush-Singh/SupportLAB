import {notFound} from 'next/navigation';
import Lesson from '../../../components/lesson';
import {topics,getTopic} from '../../../lib/topics.js';
export function generateStaticParams(){return topics.map(t=>({slug:t.slug}))}
export async function generateMetadata({params}){const {slug}=await params;const topic=getTopic(slug);return {title:topic?.title||'Topic not found'}}
export default async function Page({params}){const {slug}=await params;const topic=getTopic(slug);if(!topic)notFound();return <Lesson topic={topic} key={slug}/>}
