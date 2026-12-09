import handler from "../../[...path].js";
export default function route(req,res){return handler({...req,query:{...req.query,routePath:["biodiversity","occurrences"]}},res);}
