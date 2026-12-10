# Trove BioScope API

A read-only biology discovery API for Trove. It aggregates public scientific records from NCBI, Ensembl, UniProt, GBIF, iNaturalist, Europe PMC and PDBe. No API keys or Vercel Environment Variables are required.

## Runtime and deployment
- Vercel Node.js serverless function.
- One serverless function (api/router.js), within the Vercel Hobby function limit.
- Zero runtime dependencies.
- Production: https://trove-bioscope-api.vercel.app
- Root URL and /api/health return the service health JSON.

## Endpoints
All routes use GET. Query limits are clamped to 1–25.

| Endpoint | Example |
|---|---|
| /api/health | /api/health |
| /api/genes/search | /api/genes/search?q=BRCA2&limit=10 |
| /api/genes/detail | /api/genes/detail?id=672 |
| /api/organisms/search | /api/organisms/search?q=Homo%20sapiens |
| /api/taxonomy/detail | /api/taxonomy/detail?id=9606 |
| /api/ensembl/lookup | /api/ensembl/lookup?species=homo_sapiens&symbol=BRCA2 |
| /api/ensembl/sequence | /api/ensembl/sequence?id=ENST00000288602 |
| /api/ensembl/homology | /api/ensembl/homology?id=ENSG00000157764 |
| /api/proteins/search | /api/proteins/search?q=insulin&limit=10 |
| /api/proteins/detail | /api/proteins/detail?accession=P01308 |
| /api/structures/detail | /api/structures/detail?pdbId=1cbs |
| /api/biodiversity/species | /api/biodiversity/species?q=Panthera%20leo |
| /api/biodiversity/occurrences | /api/biodiversity/occurrences?taxonKey=5219404&limit=10 |
| /api/observations | /api/observations?q=red%20fox&limit=10 |
| /api/literature/search | /api/literature/search?q=CRISPR&limit=10 |

## Response format
Success: { ok: true, data, meta }
Error: { ok: false, error: { code, message }, meta }

General upstream requests have a 13-second timeout, within the configured 15-second function duration. Literature search gives Europe PMC a 3.5-second primary timeout, then uses NCBI PubMed as a bounded fallback (up to 4 seconds per NCBI request) so temporary Europe PMC delays do not make the feature unavailable. Only GET and OPTIONS are accepted.

## Provider notes
- NCBI: gene and taxonomy search/detail through E-utilities.
- Ensembl: gene symbol lookup, cDNA sequence and orthology.
- UniProt: protein search and accession detail.
- PDBe: PDB structure entry summary.
- GBIF: species matching and occurrence records.
- iNaturalist: organism observations.
- Europe PMC: scientific literature search with NCBI PubMed fallback when Europe PMC times out or is unavailable. Europe PMC is given a short timeout so the fallback can run within the Vercel function duration. PubMed fallback records may not include abstracts; response metadata identifies the fallback provider.

GBIF occurrence records may include license and dataset attribution. iNaturalist photo licenses and attribution vary by photo. Clients must preserve and display these fields and must not assume every image is reusable. Follow each provider's attribution and usage guidance.

This is an educational discovery API, not a medical diagnostic service. It does not provide wet-lab instructions or instructions for culturing or modifying organisms.
