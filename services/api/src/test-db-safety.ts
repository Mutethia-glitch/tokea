/**
 * Stop integration suites before ANY write to a member/development database.
 * Only the disposable GitHub Actions db or our random one-shot sandbox is allowed.
 */
export function assertIsolatedTestDatabase():void {
  const raw=process.env.DATABASE_URL;
  let url:URL|null=null;
  try{if(raw)url=new URL(raw);}catch{/* fail closed */}
  const allowedHost=!!url&&["127.0.0.1","localhost"].includes(url.hostname);
  const allowedName=!!url&&/^\/tokea_(?:ci|review_test_[a-f0-9]{12})$/.test(url.pathname);
  if(!url||!["postgres:","postgresql:"].includes(url.protocol)||!allowedHost||!allowedName){
    throw new Error(
      "Refusing integration tests outside isolated local tokea_ci or "+
      "tokea_review_test_<12 hex> PostgreSQL. Never run them against tokea_dev."
    );
  }
}
