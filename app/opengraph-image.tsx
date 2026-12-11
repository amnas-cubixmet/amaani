import {ImageResponse} from 'next/og';
export const size={width:1200,height:630};
export const alt='AMAANI — Food & Commodity Trading Enquiries';
export const contentType='image/png';
export default function OpenGraphImage(){
 return new ImageResponse(<div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',justifyContent:'center',padding:'80px',background:'#F8F4EF',color:'#590B32',borderBottom:'20px solid #590B32'}}>
 <div style={{display:'flex',alignItems:'center',gap:24,marginBottom:54}}><svg width="88" height="88" viewBox="0 0 100 100"><path d="M30 76H47V61H30V28H72V76H86V27Q86 14 72 14H28Q14 14 14 28V62Q14 76 30 76Z" fill="#590B32"/></svg><div style={{fontSize:55,fontWeight:700,letterSpacing:9}}>AMAANI</div></div>
 <div style={{fontSize:72,fontWeight:700,lineHeight:1.08,display:'flex',flexDirection:'column'}}><span>Good food.</span><span>Better connections.</span></div>
 <div style={{fontSize:30,color:'#875165',marginTop:35}}>Food &amp; commodity trading enquiries</div>
 </div>,size);
}
