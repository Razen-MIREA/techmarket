// Печатает таблицу: имя файла фото и запрос для поиска.  node scripts/list-images.mjs
import { products } from '../src/products.js'
for (const p of products) console.log(`| ${p.id}.jpg | ${p.name} | ${p.name.replace(/^[^ ]+ /, '')} фото на белом фоне |`)
