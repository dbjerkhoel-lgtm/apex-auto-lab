import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {isSupportedDemoPath,demoPublicPaths} from "../app/demo-route-catalog.ts";

test("every established APEX route and synthetic document remains supported",()=>{
 for(const path of [...demoPublicPaths,"/quote/APEX-Q-2048","/invoice/APEX-I-1042","/quote/Q-2026_001"]) assert.equal(isSupportedDemoPath(path),true,path);
 for(const value of ["https://example.test/estimate?service=svc-tint","https://example.test/admin?workspace=Quotes&record=APEX-Q-2048","https://example.test/track?ref=APEX-J-2048","https://example.test/?guided=estimate"]) assert.equal(isSupportedDemoPath(new URL(value).pathname),true,value);
});

test("colon, encoded colon, invented nested paths and extra document segments fail",()=>{
 for(const path of ["/tracking:seo-audit-not-a-real-record","/:r1:","/%3Ar1%3A","/%3ar1%3a","/%253Ar1%253A","/not-an-exhibit","/services/not-real","/admin/not-real","/quote/APEX:Q:2048","/quote/APEX%3AQ%3A2048","/quote/APEX-Q-2048/extra","/invoice/APEX-I-1042/extra"]) assert.equal(isSupportedDemoPath(path),false,path);
});

test("catch-all rejects unsupported paths before metadata and rendering",()=>{
 const source=readFileSync(new URL("../app/[...slug]/page.tsx",import.meta.url),"utf8");
 assert.match(source,/if \(!isSupportedDemoPath\(path\)\) notFound\(\);\s*return metadataForPath\(path\)/);
 assert.match(source,/if \(!isSupportedDemoPath\(`\/\$\{slug.join\("\/"\)\}`\)\) notFound\(\);\s*return <SiteApp \/>/);
});
