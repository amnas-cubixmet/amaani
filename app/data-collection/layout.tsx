import type {Metadata,Viewport} from 'next';
export const metadata:Metadata={
 title:'AMAANI | Business registration',
 manifest:'/collection.webmanifest',
 appleWebApp:{capable:true,title:'AMAANI',statusBarStyle:'default'},
 icons:{apple:'/collection-apple-180.png'},
 robots:{index:false,follow:false}
};
export const viewport:Viewport={themeColor:'#590B32',viewportFit:'cover'};
export default function CollectionLayout({children}:{children:React.ReactNode}){return children}
