import Svg,{Path} from 'react-native-svg';
const P={eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10-3a3 3 0 100 6 3 3 0 000-6z',eyeoff:'M3 3l18 18M10 6c7-2 12 6 12 6l-3 4M6 7c-3 2-4 5-4 5s4 7 10 7l3-1',home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',tontines:'M12 3a9 9 0 100 18 9 9 0 000-18zm0 5a4 4 0 100 8 4 4 0 000-8z',plan:'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4',history:'M4 12a8 8 0 103-6L4 8M4 4v4h4M12 8v5l3 2',alerts:'M6 16v-5a6 6 0 1112 0v5l2 2H4zM10 21h4',profile:'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-5 15-5 16 0'};
export default function Icon({name,color,size=22}:{name:string;color:string;size?:number}){
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d={P[name as keyof typeof P]} stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/></Svg>;
}
