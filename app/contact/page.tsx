import Link from 'next/link';
import PublicPage from '../PublicPage';
import {pageMetadata,whatsapp,quoteMessage,phone} from '../seo';
import '../trading-home.css';
const title='Contact AMAANI';
const description='Discuss food commodity sourcing, bulk purchase requirements and quotation enquiries with AMAANI by phone or WhatsApp.';
export const metadata=pageMetadata(title+' | Food Commodity Enquiries',description,'/contact');
export default function Contact(){return <PublicPage title={title} description={description} path="/contact" type="ContactPage"><div className="th-category-body"><h2>Business enquiries</h2><p>Phone and WhatsApp: <a href={'tel:'+phone}>+91 95268 88999</a></p><p>Include your product, specification, quantity, packing preference and destination. If you have a required delivery date or documentation needs, mention those as well. Commercial details are confirmed through discussion.</p><div className="th-actions"><a className="th-btn th-primary" href={whatsapp(quoteMessage('Business enquiry'))} target="_blank" rel="noopener noreferrer">Request a quote on WhatsApp</a><a className="th-btn th-outline" href={'tel:'+phone}>Call AMAANI</a></div><h2>Find the right product category</h2><p><Link href="/products">Explore product categories</Link> or <Link href="/food-sourcing">prepare your sourcing enquiry</Link>.</p></div></PublicPage>}
