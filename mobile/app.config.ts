import type {ExpoConfig,ConfigContext} from 'expo/config';
export default ({config}:ConfigContext):ExpoConfig=>{
  const c=config as ExpoConfig;
  if(process.env.EXPO_PUBLIC_APP!=='admin')return c;
  const id='com.coopecnet.organisateur';
  return{...c,name:'COOPEC Organisateur',slug:'coopec-organisateur',android:{...c.android,package:id},ios:{...c.ios,bundleIdentifier:id},web:{...c.web,name:'COOPEC Organisateur'}};
};
