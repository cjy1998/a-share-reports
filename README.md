# A股复盘报告档案

每日 A 股复盘报告存档站，按 **年 / 月 / 日** 归档，支持年份下拉筛选、月/日两级菜单浏览、**左右分屏对比阅读**。

## 功能

- **顶部年份下拉框**：切换年份后，左侧菜单只显示该年份的月份与日期
- **左侧菜单**：月份为一级菜单（可展开/折叠），日期为二级菜单
- **右侧内容区**：单屏模式展示选中日期的报告（同日多份报告用标签页切换）
- **分屏对比**：点击「⫿ 分屏对比」进入双栏模式，左右两栏可独立选择任意日期的任意报告进行对比阅读
- 纯静态实现，无需后端，可直接部署到 GitHub Pages / Cloudflare Pages

## 目录结构

```
a-share-reports/
├── index.html          # 导航页（年份下拉 + 月/日菜单 + 分屏对比）
├── build-index.js      # 索引生成脚本（新增报告后运行）
├── data/
│   └── index.json      # 报告索引（由脚本生成，勿手改）
└── reports/            # 报告归档目录
    └── YYYY/           # 年份，如 2026
        └── MM/         # 月份，如 08
            └── YYYY-MM-DD/   # 日期，如 2026-08-12
                └── 标题_YYYYMMDD.html   # 当日报告（可多份）
```

## 新增报告流程

1. 将报告 HTML 放入 `reports/YYYY/MM/YYYY-MM-DD/` 目录（文件命名：`标题_YYYYMMDD.html`）
2. 运行索引生成：`node build-index.js`
3. 提交并推送：`git add . && git commit -m "add report YYYY-MM-DD" && git push`

## 本地预览

```bash
# 需要 HTTP 服务（file:// 直接打开无法加载索引）
cd a-share-reports
python3 -m http.server 8080
# 浏览器访问 http://localhost:8080
```

## 部署到 Cloudflare Pages

1. 推送本仓库到 GitHub
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git
3. 选择仓库，构建命令留空（纯静态），输出目录填 `.`（或留默认）
4. 保存后自动部署，获得 `https://<项目名>.pages.dev` 域名

> 报告内容基于公开数据分析，不构成投资建议。
