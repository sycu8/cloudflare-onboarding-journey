#!/usr/bin/env node
/**
 * Record the Vietnam day a reviewed post is shipped, in the same commit
 * as the post. The weekly cap reads this file plus D1.
 *
 *   APPROVED=slug node --experimental-strip-types scripts/blog-cadence-log.mjs
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { recordShipped, todayInVietnam } from './lib/blog-review/cadence.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'src/data/blogCadence.json');
const log = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { published: [] };
const on = todayInVietnam();
const slugs = String(process.env.APPROVED || '').split(',').map((slug) => slug.trim()).filter(Boolean);
const next = recordShipped(log, slugs.map((slug) => ({ slug, on })));
writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`);
console.log(`cadence log ${slugs.join(', ')} on ${on}`);
