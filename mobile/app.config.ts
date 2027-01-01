import type {ExpoConfig,ConfigContext} from 'expo/config';
export default ({config}:ConfigContext):ExpoConfig=>{
  const c=config as ExpoConfig;
  if(process.env.EXPO_PUBLIC_APP!=='admin')return process.env.EXPO_BASE?{...c,experiments:{...c.experiments,baseUrl:process.env.EXPO_BASE}}:c;
  const id='com.coopecnet.organisateur';
  return{...c,name:'COOPEC Organisateur',slug:'coopec-organisateur',android:{...c.android,package:id},ios:{...c.ios,bundleIdentifier:id},web:{...c.web,name:'COOPEC Organisateur'}};
};
