import {Monitor,Network,Users,Mail,MonitorCog,Cpu,Printer,Shield,Headset,Wrench} from 'lucide-react';
const icons={Monitor,Network,Users,Mail,MonitorCog,Cpu,Printer,Shield,Headset,Wrench};
export function CategoryIcon({category,size=22}){const Icon=icons[category.icon]||Monitor;return <span className={'category-icon '+category.color}><Icon size={size} strokeWidth={1.8}/></span>}
