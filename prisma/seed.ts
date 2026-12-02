import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const cats: Record<string,string> = {"photosun-bluecut":"Photosun Bluecut","bluecut":"Bluecut","prescription":"Prescription Eyewear","sunglasses":"Sunglasses","night-driving":"Night Driving","accessories":"Accessories"};
// দাম ডেমো প্লেসহোল্ডার — অ্যাডমিন থেকে এডিট করুন
const P: [string,string,number][] = [
["photosun-bluecut","Titan Square",1490],["photosun-bluecut","Smoke Classic Black",1490],["photosun-bluecut","Aero Ultra Slim",1590],
["bluecut","Bluecut Elite ON",990],["bluecut","Classic Bluecut AR",1090],
["prescription","Metro Square",1290],["prescription","Studio Round",1290],
["sunglasses","Vintage Wood Grain",1390],["sunglasses","Polarized Classic",1490],["sunglasses","Magnetic 6-in-1",1990],
["night-driving","Rider Night Driving",1190],["accessories","Anti-Fog Spray",250]];
const PUBLISH = process.env.SEED_PUBLISHED === "true"; // শুধু টেস্ট ডোমেইনে
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-");
async function main(){
  let i=0; for(const [s,n] of Object.entries(cats)) await db.category.upsert({where:{slug:s},update:{},create:{slug:s,name:n,sort:i++}});
  for(const [c,name,price] of P){
    const cat=await db.category.findUniqueOrThrow({where:{slug:c}});
    await db.product.upsert({where:{slug:slug(name)},update:PUBLISH?{published:true}:{},create:{slug:slug(name),name,categoryId:cat.id,published:PUBLISH,
      variants:{create:[{sku:"PVBD-"+slug(name).toUpperCase(),label:"Default",price,stock:20}]}}});
  }
  for(const key of ["gtmId","metaVerification"]) await db.setting.upsert({where:{key},update:{},create:{key,value:""}});
}
main().finally(()=>db.$disconnect());
