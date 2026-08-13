#!/usr/bin/env node
/* build-index.js — 扫描 reports/ 目录生成 data/index.json
 * 用法: node build-index.js
 * 报告命名: <标题>_YYYYMMDD.html  (如 三维一体复盘_20260812.html)
 * 目录:    reports/YYYY/MM/YYYY-MM-DD/xxx.html
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const REPORTS_DIR = path.join(ROOT, 'reports');
const OUT = path.join(ROOT, 'data', 'index.json');

const pad = (n) => String(n).padStart(2, '0');
const STYLE_HINT = { '三维一体': '技术面', '短线博弈': '短线', '全景复盘': '全景', '热点速览': '速览' };
/* 报告展示优先级：数值越小越靠前（决定首屏/分屏默认选中） */
const PRIORITY = { '全景复盘': 0, '三维一体': 1, '短线博弈': 2, '热点速览': 3 };

function priorityOf(title) {
  for (const k of Object.keys(PRIORITY)) { if (title.includes(k)) return PRIORITY[k]; }
  return 99;
}

function reportSort(a, b) {
  const pa = priorityOf(a.title);
  const pb = priorityOf(b.title);
  if (pa !== pb) return pa - pb;
  return a.title.localeCompare(b.title, 'zh');
}

function scanYear(dir) {
  const years = [];
  for (const y of fs.readdirSync(dir).sort()) {
    if (!/^\d{4}$/.test(y)) continue;
    const yPath = path.join(dir, y);
    if (!fs.statSync(yPath).isDirectory()) continue;
    const months = [];
    for (const m of fs.readdirSync(yPath).sort()) {
      if (!/^\d{2}$/.test(m)) continue;
      const mPath = path.join(yPath, m);
      if (!fs.statSync(mPath).isDirectory()) continue;
      const days = [];
      for (const d of fs.readdirSync(mPath).sort()) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
        const dPath = path.join(mPath, d);
        if (!fs.statSync(dPath).isDirectory()) continue;
        const reports = [];
        for (const f of fs.readdirSync(dPath)) {
          const m2 = f.match(/^(.*)_(\d{8})\.html$/);
          if (!m2) continue;
          const title = m2[1];
          let style = '';
          for (const k of Object.keys(STYLE_HINT)) { if (title.includes(k)) { style = STYLE_HINT[k]; break; } }
          reports.push({
            title,
            style,
            file: `reports/${y}/${m}/${d}/${f}`
          });
        }
        if (reports.length) {
          days.push({ date: d, reports: reports.sort(reportSort) });
        }
      }
      if (days.length) months.push({ month: m, days });
    }
    if (months.length) years.push({ year: y, months });
  }
  return years;
}

const index = {
  updated: new Date().toISOString().slice(0, 10),
  years: scanYear(REPORTS_DIR)
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(index, null, 2), 'utf8');
console.log(`index.json 已生成: ${index.years.length} 年, ${index.years.reduce((s, y) => s + y.months.length, 0)} 个月, 共 ${index.years.reduce((s, y) => s + y.months.reduce((a, m) => a + m.days.length, 0), 0)} 天报告`);
