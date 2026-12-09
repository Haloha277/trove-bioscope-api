import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";

test("documented endpoint inventory", async () => {
 const readme=await readFile(new URL("../README.md",import.meta.url),"utf8");
 for(const route of ["/api/health","/api/genes/search","/api/genes/detail","/api/organisms/search","/api/taxonomy/detail","/api/ensembl/lookup","/api/ensembl/sequence","/api/ensembl/homology","/api/proteins/search","/api/proteins/detail","/api/structures/detail","/api/biodiversity/species","/api/biodiversity/occurrences","/api/observations","/api/literature/search"]) assert.ok(readme.includes(route),route);
});
test("router enforces method, bounded limits, fixed upstreams and abort timeout", async () => {
 const source=await readFile(new URL("../api/router.js",import.meta.url),"utf8");
 assert.match(source,/METHOD_NOT_ALLOWED/);
 assert.match(source,/Math\.min\(25/);
 assert.match(source,/AbortController/);
 assert.match(source,/UPSTREAM_ERROR/);
 assert.doesNotMatch(source,/req\.query\.url/);
});
test("single serverless router stays within Vercel Hobby function limit", async () => {
 const apiFiles=[];
 async function walk(dir){for(const item of await readdir(new URL("../"+dir,import.meta.url),{withFileTypes:true})){const p=dir+"/"+item.name;if(item.isDirectory())await walk(p);else if(p.endsWith(".js"))apiFiles.push(p);}}
 await walk("api");
 assert.deepEqual(apiFiles,["api/router.js"]);
});
test("all seven providers and health route are present", async () => {
 const source=await readFile(new URL("../api/router.js",import.meta.url),"utf8");
 for(const provider of ["ensembl","ncbi","uniprot","gbif","inat","epmc","pdbe"]) assert.ok(source.includes(provider));
 assert.match(source,/Trove BioScope API/);
});
