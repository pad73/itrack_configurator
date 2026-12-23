// loads TrackCore + CSV of the program (ITRACK_DIR, default: the program folder two levels up)
const fs=require('fs'),path=require('path');global.window=global;
const D=process.env.ITRACK_DIR||path.resolve(__dirname,'../..');
const TrackCore=new Function('window',fs.readFileSync(D+'/js/trackcore.js','utf8')+';return TrackCore;')(global);
const P=TrackCore.readParts(fs.readFileSync(D+'/data/itrack_data.csv','utf8')).parts;
const by=new Map(P.map(q=>[q.code,q]));
module.exports={TC:TrackCore,by,lay:(segs,scale='H0')=>TrackCore.layout({segs,boxes:[],scale},by,{})};
if(require.main===module&&process.argv[2]==='spacing'){const o={};for(const s of ['H0','TT','N'])o[s]=TrackCore.maxSpacingDefault(P,s)/10;console.log(JSON.stringify(o));}
