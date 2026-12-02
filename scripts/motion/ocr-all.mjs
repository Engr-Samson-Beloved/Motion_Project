import {execFileSync} from 'node:child_process';
for(const id of ['IMG_6577','IMG_6578','IMG_6579','IMG_6580','IMG_6581','IMG_6582'])execFileSync('scripts/motion/ocr',[`motion-intelligence/extracted-frames/${id}`,`motion-intelligence/analysis/${id}/ocr.json`],{stdio:'inherit'});
