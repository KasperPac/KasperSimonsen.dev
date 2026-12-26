// art/export/*.glb (Blender exports) → public/models/*.glb (what the site loads).
import { mkdir, stat } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { EXTMeshoptCompression } from "@gltf-transform/extensions";
import { dedup, prune, reorder, weld } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import { createIO } from "./io.mjs";

// devices.glb comes from scripts/blender/devices.py; the other two from scripts/blender/export.py.
const MODELS = ["street", "office", "devices"];

/**
 * Size optimisation that never touches names, hierarchy or node transforms. Deliberately absent:
 * join/flatten/instance (they merge or rename the nodes hotspots are looked up by), simplify (it eats
 * the edges we draw), dropping unused vertex attributes (the device screens get their texture on the site, so
 * their UVs look unused here) and quantize (it rewrites node transforms, which fights Blender animations).
 */
export async function optimise(doc) {
  await MeshoptEncoder.ready;
  await doc.transform(prune({ keepLeaves: true, keepAttributes: true }), dedup(), weld(), reorder({ encoder: MeshoptEncoder }));
  doc
    .createExtension(EXTMeshoptCompression)
    .setRequired(true)
    .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  return doc;
}

async function main() {
  const io = await createIO();
  await mkdir("public/models", { recursive: true });
  // Name models on the command line to build only those: node scripts/models/build.mjs devices
  const names = process.argv.slice(2).length ? process.argv.slice(2) : MODELS;
  for (const name of names) {
    const from = `art/export/${name}.glb`;
    const to = `public/models/${name}.glb`;
    await io.write(to, await optimise(await io.read(from)));
    const [a, b] = await Promise.all([stat(from), stat(to)]);
    console.log(`${name}: ${(a.size / 1024).toFixed(0)} KB → ${(b.size / 1024).toFixed(0)} KB`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
