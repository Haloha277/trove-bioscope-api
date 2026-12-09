# Trove BioScope API

A read-only biology discovery API for Trove, aggregating public scientific data from NCBI, Ensembl, UniProt, GBIF, iNaturalist, Europe PMC and PDBe. No API keys or environment variables are required.

## Runtime
Vercel Node.js serverless function, Node 20+, zero runtime dependencies.

## Endpoints
- GET /api/health
- GET /api/ensembl/lookup?species=homo_sapiens&symbol=BRCA2\n- GET /api/ensembl/sequence?id=ENSG00000139618\n- GET /api/ensembl/homology?id=ENSG00000139618\n- GET /api/genes/search?q=BRCA2&limit=10
- GET /api/genes/detail?id=672
- GET /api/organisms/search?q=Homo%20sapiens
- GET /api/taxonomy/detail?id=9606
- GET /api/proteins/search?q=insulin&limit=10
- GET /api/proteins/detail?accession=P01308
- GET /api/structures/detail?pdbId=1cbs
- GET /api/biodiversity/species?q=Panthera%20leo
- GET /api/biodiversity/occurrences?taxonKey=521940&limit=10
- GET /api/observations?q=red%20fox&limit=10
- GET /api/literature/search?q=CRISPR&limit=10

Success envelope: { ok: true, data, meta }. Error envelope: { ok: false, error: { code, message }, meta }. Limits are clamped to 1–25. Only GET and OPTIONS are accepted. Upstream requests have a 9-second timeout and fixed provider hosts.

## Provider notes
- NCBI: gene and taxonomy search/summary via E-utilities.
- UniProt: protein search and accession lookup.
- PDBe: PDB entry summary.
- GBIF: taxonomic match and occurrence records.
- iNaturalist: observation search.
- Europe PMC: literature search.
- Ensembl: symbol lookup, cDNA sequence retrieval, and orthologue lookup by Ensembl stable ID.

GBIF occurrence records may include license and dataset attribution. iNaturalist photo licenses and attribution vary by individual photo; render those fields and do not assume every image is reusable. Follow each upstream provider's terms and attribution guidance.

This is an educational discovery API, not a medical diagnostic service. It does not provide wet-lab instructions or instructions for culturing or modifying organisms.
