import Link from 'next/link';
import PublicPage from '../PublicPage';
import {pageMetadata,whatsapp,quoteMessage,phone} from '../seo';
import '../trading-home.css';
import {getSiteContent} from '../site-content-server';
import {siteCategories,phoneLink,waLink,quoteText} from '../site-content';
export const dynamic='force-dynamic';
export async function generateMetadata(){const content=await getSiteContent();return pageMetadata(content["contact.seoTitle"],content["contact.seoDescription"],"/contact")}
export default async function Contact(){const content=await getSiteContent();const t=(key:string)=>content[key];const title=t("contact.title"),description=t("contact.intro");return <PublicPage content={content} title={title} description={description} path="/contact" type="ContactPage"><div className="th-category-body"><h2>{t("contact.text1")}</h2><p>{t("contact.text2")}<a href={phoneLink(content)}>{t('global.phone')}</a></p><p>{t("contact.text3")}</p><div className="th-actions"><a className="th-btn th-primary" href={waLink(content,quoteText(content,'Business enquiry'))} target="_blank" rel="noopener noreferrer">{t("contact.text4")}</a><a className="th-btn th-outline" href={phoneLink(content)}>{t("contact.text5")}</a></div><h2>{t("contact.text6")}</h2><p><Link href="/products">{t("contact.text7")}</Link>{t("contact.text8")}<Link href="/food-sourcing">{t("contact.text9")}</Link>.</p></div></PublicPage>}
