import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("documented route inventory", async () => {
 const readme=await readFile(new URL("../README.md",import.meta.url),"utf8");
 for(const route of ["/api/health","/api/ensembl/lookup/:species/:symbol","/api/ensembl/sequence/:id","/api/ensembl/homology/:id","/api/genes/search","/api/organisms/search","/api/proteins/search","/api/structures/:pdbId","/api/biodiversity/species","/api/biodiversity/occurrences","/api/observations","/api/literature/search"]) assert.ok(readme.includes(route),route);
});
test("handler enforces method, bounded limits and fixed upstreams", async () => {
 const source=await readFile(new URL("../api/[...path].js",import.meta.url),"utf8");
 assert.match(source,/METHOD_NOT_ALLOWED/);
 assert.match(source,/Math\.min\(25/);
 assert.match(source,/AbortController/);
 assert.match(source,/UPSTREAM_ERROR/);
 assert.doesNotMatch(source,/req\.query\.url/);
});
test("provider catalogue and health route are present", async () => {
 const source=await readFile(new URL("../api/[...path].js",import.meta.url),"utf8");
 for(const provider of ["ensembl","ncbi","uniprot","gbif","inat","epmc","pdbe"]) assert.ok(source.includes(provider));
 assert.match(source,/Trove BioScope API/);
});
