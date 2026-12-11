import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {verify} from '../../../lib/auth';
import ContentEditor from './ContentEditor';
import './content.css';
export const dynamic='force-dynamic';
export const metadata={title:'Website Content | AMAANI Admin',robots:{index:false,follow:false}};
export default async function ContentPage(){const session=verify((await cookies()).get('amaani_session')?.value);if(session?.role!=='admin')redirect('/admin');return <ContentEditor/>}
