import test from 'node:test';
import assert from 'node:assert/strict';
import {validateMediaKit} from '../concepts/motion-lab/media-kit-data.mjs';
import snapshot from '../concepts/motion-lab/media-kit-snapshot.json' with {type:'json'};
import {createMediaKitHandler} from '../api/media-kit.js';
test('public snapshot validates and contains only displayed aggregate values',()=>{
 const v=validateMediaKit({...snapshot,privateField:'not public'});
 assert.ok(v);assert.equal(v.privateField,undefined);assert.equal(v.totalFollowers,82900);
 for(const bad of [{asOf:'2026-02-30'},{totalFollowers:-1},{engagementRate:NaN},{maleShare:100},{countries:[{code:'<x',share:2}]},{countries:[{code:'BR',share:2},{code:'BR',share:1}]}]) assert.equal(validateMediaKit({...snapshot,...bad}),null);
});
test('same-origin API keeps last verified snapshot on failure or older source',async()=>{
 for(const fetcher of [async()=>{throw new Error('unavailable');},async()=>({ok:true,text:async()=>JSON.stringify({...snapshot,asOf:'2026-12-01'})}),async()=>({ok:true,text:async()=>'<html>'})]){
   const result={headers:{},setHeader(key,value){this.headers[key]=value;},status(code){this.code=code;return this;},json(value){this.body=value;}};
   await createMediaKitHandler(fetcher)({method:'GET'},result);
   assert.equal(result.code,200);assert.equal(result.body.asOf,snapshot.asOf);assert.equal(result.body.totalFollowers,snapshot.totalFollowers);
 }
});
test('same-origin API returns valid newer figures without exposing extra fields',async()=>{
 const result={setHeader(){},status(code){this.code=code;return this;},json(value){this.body=value;}};
 await createMediaKitHandler(async()=>({ok:true,text:async()=>JSON.stringify({...snapshot,totalFollowers:83000,extra:'do not publish'})}))({method:'GET'},result);
 assert.equal(result.body.totalFollowers,83000);assert.equal(result.body.extra,undefined);
});
