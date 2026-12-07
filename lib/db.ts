import { MongoClient } from 'mongodb';
let client: Promise<MongoClient> | undefined;
export async function db() {
  const uri=process.env.MONGODB_URI;
  if(!uri) throw new Error('MongoDB not configured');
  if(!client) client=new MongoClient(uri,{serverSelectionTimeoutMS:8000}).connect().catch(e=>{client=undefined;throw e});
  return (await client).db(process.env.MONGODB_DB||'amaani');
}
