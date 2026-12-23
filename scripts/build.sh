#!/bin/sh
# รวม Worker เป็นไฟล์เดียวสำหรับวางใน Cloudflare
cd "$(dirname "$0")/.." && npx --yes esbuild worker/worker.js --bundle --format=esm --charset=utf8 --outfile=worker/dist.js --banner:js="// สร้างด้วย npm run build ห้ามแก้ไฟล์นี้ตรง ๆ วางทั้งไฟล์ใน Cloudflare Worker"
