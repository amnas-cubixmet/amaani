import Link from 'next/link';
import PublicPage from '../PublicPage';
import {pageMetadata,whatsapp,quoteMessage} from '../seo';
import '../trading-home.css';
import {getSiteContent} from '../site-content-server';
import {siteCategories,phoneLink,waLink,quoteText} from '../site-content';
export const dynamic='force-dynamic';
export async function generateMetadata(){const content=await getSiteContent();return pageMetadata(content["sourcing.seoTitle"],content["sourcing.seoDescription"],"/food-sourcing")}
export default async function Sourcing(){const content=await getSiteContent();const t=(key:string)=>content[key];const title=t("sourcing.title"),description=t("sourcing.intro");return <PublicPage content={content} title={title} description={description} path="/food-sourcing"><div className="th-category-body"><h2>{t("sourcing.text1")}</h2><ol><li><strong>{t("sourcing.text2")}</strong>{t("sourcing.text3")}</li><li><strong>{t("sourcing.text4")}</strong>{t("sourcing.text5")}</li><li><strong>{t("sourcing.text6")}</strong>{t("sourcing.text7")}</li><li><strong>{t("sourcing.text8")}</strong>{t("sourcing.text9")}</li><li><strong>{t("sourcing.text10")}</strong>{t("sourcing.text11")}</li></ol><h2>{t("sourcing.text12")}</h2><p>{t("sourcing.text13")}</p><h2>{t("sourcing.text14")}</h2><p><Link href="/products">{t("sourcing.text15")}</Link>{t("sourcing.text16")}</p><div className="th-actions"><a className="th-btn th-primary" href={waLink(content,quoteText(content,'Bulk food sourcing'))} target="_blank" rel="noopener noreferrer">{t("sourcing.text17")}</a></div></div></PublicPage>}
