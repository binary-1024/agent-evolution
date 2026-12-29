#!/usr/bin/env node
// Use the very same evaluator as the interactive workbench, without a server.
import {readFileSync,statSync} from 'node:fs';
import './checks.js';

function read(file) {
  const stat=statSync(file);
  if (!stat.isFile() || stat.size>8*1024*1024) throw new Error('单个输入必须是 8 MiB 以内的普通文件');
  return readFileSync(file,'utf8').replace(/^\uFEFF/,'');
}
try {
  const args=process.argv.slice(2);
  const usage='用法  node evaluate.mjs [contracts.json trials.jsonl] [--strict | --audit labels.json | --plan plan.json]';
  const strict=args.at(-1)==='--strict', audit=args.at(-2)==='--audit', planned=args.at(-2)==='--plan';
  const files=args.slice(0,args.length-(audit||planned?2:strict?1:0));
  if ((files.length!==2 && files.length!==0) || files.some(f=>f.startsWith('--')) || ((audit||planned)&&args.at(-1).startsWith('--'))) throw new Error(usage);
  const [a,b]=files.length?files:['contracts.json',planned?'scheduled.jsonl':'trials.jsonl'].map(f=>new URL(f,import.meta.url));
  const {evaluate,parse}=globalThis.evalAtlasKit;
  let tasks;
  try { tasks=JSON.parse(read(a)); }
  catch (error) { throw new Error('任务文件读取或解析失败。'+error.message); }
  const report=evaluate(tasks,parse(read(b)),planned?JSON.parse(read(args.at(-1))):undefined);
  if(planned && report.gate.status!=='review')process.exitCode=1;
  if(audit){
    report.audit=globalThis.evalAtlasKit.compare(report.runs,JSON.parse(read(args.at(-1))));
    if(report.audit.differences.length)process.exitCode=1;
  }
  process.stdout.write(JSON.stringify(report,null,2)+'\n');
  if (strict && (report.byVersion.some(v=>v.pass!==v.total || v.untested.length) || report.paired?.rows.some(p=>!p.base||!p.variant))) process.exitCode=1;
} catch(error) {
  process.stderr.write(error.message+'\n');
  process.exitCode=2;
}
