import {notFound} from 'next/navigation';
import {getMission,missions} from '../../../lib/mission-data.js';
import MissionWorkbench from '../../../components/mission-workbench';
export function generateStaticParams(){return missions.map(m=>({id:m.id}))}
export async function generateMetadata({params}){const {id}=await params;const mission=getMission(id);return {title:mission?mission.id+' · '+mission.title:'Ticket not found'}}
export default async function Page({params}){const {id}=await params;const mission=getMission(id);if(!mission)notFound();return <MissionWorkbench mission={mission}/>}
