import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// The printed examples use the same initial values, slider formatting and arithmetic as the website.
export function samples(){
  const notes=new Map(readFileSync(new URL('../../models/src/observations.txt',import.meta.url),'utf8')
    .trim().split(/\r?\n/).map(row=>row.split('|')));
  const {modelLabs,modelLabSpec}=globalThis;
  assert.equal(modelLabs.length,notes.size);
  return modelLabs.map(lab=>{
    const {controls,display,html,trial}=modelLabSpec(lab.id);
    const example=params=>{
      const output=html(params);
      const metrics=[...output.matchAll(/<div><span>(.*?)<\/span><b>(.*?)<\/b><\/div>/g)].map(m=>m.slice(1));
      const formula=output.match(/<div class="lab-formula">(.*?)<\/div>/s)[1].split('<br>');
      const inputs=controls.map(c=>[c.label,display(c,params[c.key]??c.initial)]);
      assert.equal(metrics.length,3,lab.id);
      assert(!formula.some(line=>/<\w+>|NaN|undefined/.test(line)),lab.id);
      return {inputs,metrics,formula};
    };
    const observation=notes.get(lab.id);
    assert(observation,lab.id);
    return {...lab,observation,initial:example({}),trial:example(trial)};
  });
}
