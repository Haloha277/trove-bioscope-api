export default function handler(req,res){
 if(req.method==="OPTIONS") return res.status(204).end();
 if(req.method!=="GET"){res.setHeader("Allow","GET, OPTIONS");return res.status(405).json({ok:false,error:{code:"METHOD_NOT_ALLOWED",message:"Only GET requests are supported."}});}
 res.setHeader("Cache-Control","public, s-maxage=30, stale-while-revalidate=60");
 return res.status(200).json({ok:true,data:{service:"Trove BioScope API",status:"operational",version:"1.0.1",providers:["NCBI","Ensembl","UniProt","GBIF","iNaturalist","Europe PMC","PDBe"]},meta:{source:"Trove",retrievedAt:new Date().toISOString()}});
}
