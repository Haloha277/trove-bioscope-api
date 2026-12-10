const SOURCES={ensembl:"https://rest.ensembl.org",ncbi:"https://eutils.ncbi.nlm.nih.gov/entrez/eutils",uniprot:"https://rest.uniprot.org",gbif:"https://api.gbif.org/v1",inat:"https://api.inaturalist.org/v1",epmc:"https://www.ebi.ac.uk/europepmc/webservices/rest",pdbe:"https://www.ebi.ac.uk/pdbe/api"};
const clean=(v,n=160)=>String(v??"").trim().slice(0,n);
const enc=encodeURIComponent;
const limit=v=>Math.min(25,Math.max(1,Number.parseInt(v,10)||10));
async function json(url,source,timeoutMs=13000){const c=new AbortController();const t=setTimeout(()=>c.abort(),timeoutMs);try{const r=await fetch(url,{headers:{accept:"application/json","user-agent":"Trove-BioScope/1.0 educational-data-discovery"},signal:c.signal});if(!r.ok){const e=new Error(source+" upstream HTTP "+r.status);e.status=r.status;throw e;}return await r.json();}finally{clearTimeout(t);}}
const ok=(res,data,source,extra={})=>res.status(200).json({ok:true,data,meta:{source,retrievedAt:new Date().toISOString(),...extra}});
const fail=(res,status,code,message)=>res.status(status).json({ok:false,error:{code,message},meta:{retrievedAt:new Date().toISOString()}});
function required(v){const q=clean(v);if(!q){const e=new Error('Query parameter "q" is required.');e.status=400;throw e;}return q;}
async function ncbi(db,q,n,timeoutMs=13000){const s=await json(SOURCES.ncbi+"/esearch.fcgi?db="+db+"&term="+enc(q)+"&retmode=json&retmax="+n,"NCBI",timeoutMs);const ids=s.esearchresult?.idlist||[];if(!ids.length)return [];const d=await json(SOURCES.ncbi+"/esummary.fcgi?db="+db+"&id="+ids.map(enc).join(",")+"&retmode=json","NCBI",timeoutMs);return ids.map(id=>({id,...(d.result?.[id]||{})}));}
async function ncbiById(db,id){const d=await json(SOURCES.ncbi+"/esummary.fcgi?db="+db+"&id="+enc(id)+"&retmode=json","NCBI");return d.result?.[id]&&d.result[id].uid?{id,...d.result[id]}:null;}
export default async function handler(req,res){
 if(req.method==="OPTIONS")return res.status(204).end();
 if(req.method!=="GET"){res.setHeader("Allow","GET, OPTIONS");return fail(res,405,"METHOD_NOT_ALLOWED","Only GET requests are supported.");}
 const p=clean(req.query.route,80).split("/").filter(Boolean),[group,action,id,symbol]=p,n=limit(req.query.limit);
 try{
  if(group==="health"&&!action)return ok(res,{service:"Trove BioScope API",status:"operational",version:"1.0.2",providers:["NCBI","Ensembl","UniProt","GBIF","iNaturalist","Europe PMC","PDBe"]},"Trove");
  if(group==="ensembl"&&action==="lookup"&&(req.query.species||id)&&(req.query.symbol||symbol)){const species=clean(req.query.species||id,40),gene=clean(req.query.symbol||symbol,40);const d=await json(SOURCES.ensembl+"/lookup/symbol/"+enc(species)+"/"+enc(gene)+"?content-type=application/json","Ensembl");return ok(res,d,"Ensembl",{species,symbol:gene});}
  if(group==="ensembl"&&action==="sequence"&&(req.query.id||id)){const stableId=clean(req.query.id||id,40);const d=await json(SOURCES.ensembl+"/sequence/id/"+enc(stableId)+"?content-type=application/json;type=cdna","Ensembl");return ok(res,d,"Ensembl",{id:stableId});}
  if(group==="ensembl"&&action==="homology"&&(req.query.id||id)){const stableId=clean(req.query.id||id,40);const d=await json(SOURCES.ensembl+"/homology/id/homo_sapiens/"+enc(stableId)+"?content-type=application/json;type=orthologues","Ensembl");return ok(res,d,"Ensembl",{id:stableId});}
  if(group==="genes"&&action==="search"){const q=required(req.query.q);return ok(res,await ncbi("gene",q,n),"NCBI Gene",{query:q});}
  if(group==="genes"&&(action==="detail"||id)){const geneId=clean(req.query.id||id,40);if(!geneId)return fail(res,400,"MISSING_ID","A gene id query parameter is required.");const a=await ncbiById("gene",geneId);return a?ok(res,a,"NCBI Gene",{id:geneId}):fail(res,404,"NOT_FOUND","Gene record not found.");}
  if(group==="organisms"&&action==="search"){const q=required(req.query.q);return ok(res,await ncbi("taxonomy",q,n),"NCBI Taxonomy",{query:q});}
  if(group==="taxonomy"&&(action==="detail"||id)){const taxId=clean(req.query.id||id,40);if(!taxId)return fail(res,400,"MISSING_ID","A taxonomy id query parameter is required.");const a=await ncbiById("taxonomy",taxId);return a?ok(res,a,"NCBI Taxonomy",{id:taxId}):fail(res,404,"NOT_FOUND","Taxonomy record not found.");}
  if(group==="proteins"&&action==="search"){const q=required(req.query.q),d=await json(SOURCES.uniprot+"/uniprotkb/search?query="+enc(q)+"&format=json&size="+n,"UniProt");return ok(res,(d.results||[]).map(x=>({accession:x.primaryAccession,id:x.uniProtkbId,protein:x.proteinDescription?.recommendedName?.fullName?.value||null,organism:x.organism?.scientificName||null,taxonId:x.organism?.taxonId||null,length:x.sequence?.length??null,function:x.comments?.find(c=>c.commentType==="FUNCTION")?.texts?.[0]?.value||null})),"UniProt",{query:q,total:d.results?.length??0});}
  if(group==="proteins"&&(action==="detail"||id)){const accession=clean(req.query.accession||id,30);if(!accession)return fail(res,400,"MISSING_ACCESSION","A UniProt accession query parameter is required.");return ok(res,await json(SOURCES.uniprot+"/uniprotkb/"+enc(accession)+"?format=json","UniProt"),"UniProt",{accession});}
  if(group==="structures"&&(action==="detail"||id)){const pdb=clean(req.query.pdbId||id,12).toLowerCase();if(!pdb)return fail(res,400,"MISSING_PDB_ID","A PDB identifier query parameter is required.");return ok(res,await json(SOURCES.pdbe+"/pdb/entry/summary/"+enc(pdb),"PDBe"),"PDBe",{pdbId:pdb});}
  if(group==="biodiversity"&&action==="species"){const q=required(req.query.q);return ok(res,await json(SOURCES.gbif+"/species/match?name="+enc(q)+"&verbose=true","GBIF"),"GBIF Species",{query:q});}
  if(group==="biodiversity"&&action==="occurrences"){const k=clean(req.query.taxonKey,20);if(!/^\d+$/.test(k))return fail(res,400,"INVALID_TAXON_KEY","A numeric taxonKey query parameter is required.");const offset=Math.min(100000,Math.max(0,Number.parseInt(req.query.offset,10)||0));const d=await json(SOURCES.gbif+"/occurrence/search?taxonKey="+k+"&limit="+n+"&offset="+offset,"GBIF");return ok(res,(d.results||[]).map(x=>({key:x.key,scientificName:x.scientificName,eventDate:x.eventDate,country:x.country,locality:x.locality,latitude:x.decimalLatitude,longitude:x.decimalLongitude,basisOfRecord:x.basisOfRecord,license:x.license||null,datasetKey:x.datasetKey||null,recordedBy:x.recordedBy||null})),"GBIF Occurrence",{count:d.results?.length??0,total:d.count??null,offset,endOfRecords:d.endOfRecords??null});}
  if(group==="observations"){const q=required(req.query.q),d=await json(SOURCES.inat+"/observations?taxon_name="+enc(q)+"&per_page="+n+"&order=desc&order_by=observed_on","iNaturalist");return ok(res,(d.results||[]).map(x=>({id:x.id,observedOn:x.observed_on,qualityGrade:x.quality_grade,speciesGuess:x.species_guess,taxon:x.taxon?{id:x.taxon.id,name:x.taxon.name,rank:x.taxon.rank,commonName:x.taxon.preferred_common_name}:null,place:x.place_guess,location:x.location,user:x.user?.login||null,photos:(x.photos||[]).map(z=>({url:z.url,attribution:z.attribution||null,licenseCode:z.license_code||null}))})),"iNaturalist",{query:q,total:d.total_results??null});}
  if(group==="literature"&&action==="search"){
   const q=required(req.query.q);
   try{
    const d=await json(SOURCES.epmc+"/search?query="+enc(q)+"&format=json&pageSize="+n+"&resultType=core","Europe PMC",3500);
    return ok(res,(d.resultList?.result||[]).map(x=>({id:x.id,source:x.source,pmid:x.pmid||null,pmcid:x.pmcid||null,doi:x.doi||null,title:x.title,authors:x.authorString,journal:x.journalTitle,date:x.firstPublicationDate,openAccess:x.isOpenAccess==="Y",abstract:x.abstractText||null,url:x.pmcid?"https://europepmc.org/articles/"+x.pmcid:x.doi?"https://doi.org/"+x.doi:null})),"Europe PMC",{query:q,total:d.hitCount??null});
   }catch(primaryError){
    const records=await ncbi("pubmed",q,n,4000);
    const mapped=records.map(x=>{
     const pmid=String(x.uid||x.id);
     const doi=x.articleids?.find(a=>a.idtype==="doi")?.value||null;
     return {id:pmid,source:"PubMed",pmid,pmcid:x.articleids?.find(a=>a.idtype==="pmc")?.value||null,doi,title:x.title||null,authors:(x.authors||[]).map(a=>a.name).filter(Boolean).join(", "),journal:x.fulljournalname||x.source||null,date:x.pubdate||null,openAccess:false,abstract:null,url:"https://pubmed.ncbi.nlm.nih.gov/"+pmid+"/"};
    });
    return ok(res,mapped,"NCBI PubMed (fallback)",{query:q,total:mapped.length,fallback:true,primaryProvider:"Europe PMC"});
   }
  }
  return fail(res,404,"ROUTE_NOT_FOUND","Unknown route. See README for endpoint documentation.");
 }catch(e){console.error("BioScope provider request failed:",e?.stack||e);const s=e.status===400?400:e.status===404?404:502;return fail(res,s,s===400?"BAD_REQUEST":s===404?"NOT_FOUND":"UPSTREAM_ERROR",s===502?"A scientific data provider is temporarily unavailable. Retry shortly.":e.message);}
}
