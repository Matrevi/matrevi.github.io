# 元耀引力 · Matrevi

元耀引力为企业定制 AI 工作流与业务软件。我们从一项具体操作入手，用真实样本验证效果，再把数据输入、模型处理、人工复核和结果回写接入现有系统。

[访问官网](https://matrevi.com/) · [网页设计规范](DESIGN.md) · [查看业务宣传册（PDF）](https://matrevi.com/brochure.html) · [联系团队](https://matrevi.com/contact.html)

[![元耀引力官网首页，展示企业 AI 工作流定制与实施服务](.github/homepage.jpg)](https://matrevi.com/)

## 三个项目，三种工作流

| 项目 | 谁在用，怎样用 |
| --- | --- |
| 麦伙计 | 门店运营人员准备货盘和话术，安排直播班次。工作台按排期上麦、回应弹幕，店员可随时接管。 |
| 舞承智学 | 民族舞学员跟随示范分段练习，通过姿态比对查看关节角度和节奏偏差，再回看练习记录。 |
| dramai | 短剧创作者把剧本拆为集、场和镜头，确认角色与场景后生成分镜。修改单个镜头时可以局部重算。 |

[浏览案例与产品截图](https://matrevi.com/cases.html) · [查看 dramai 源码](https://github.com/hyyyyyyz/dramai)

## 项目如何交付

双方先确定优先处理的环节和预期产出，再用日常及异常样本试跑。业务人员确认结果后，团队开发功能、对接数据与权限，最后沿真实流程验收，移交配置与操作手册。官网以单据字段提取为例，说明如何核对准确率、处理耗时和人工接管流程。

[交付流程](https://matrevi.com/delivery.html) · [验收与报价](https://matrevi.com/#acceptance) · [核心团队](https://matrevi.com/team.html)

## 本地预览与维护

网站使用 HTML、CSS 和原生 JavaScript。在仓库根目录运行以下命令，即可在浏览器打开本地预览。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

[打开本地预览](http://127.0.0.1:8000/)

| 修改内容 | 对应文件 |
| --- | --- |
| 首页与各章内容 | [首页](index.html)（含验收与报价）、[业务](services.html)、[案例](cases.html)、[交付](delivery.html)、[团队](team.html)、[联系](contact.html) |
| 设计规范、颜色与公共组件 | [DESIGN.md](DESIGN.md)、[brand.css](brand.css) |
| 页面布局和移动端排版 | [site.css](site.css)、[brochure.css](brochure.css) |
| 当前章节、手机菜单、方向键翻页与旧链接跳转 | [home.js](home.js)、[navigation.js](navigation.js) |
| 首屏光轨、暂停与播放、减少动态效果 | [orbit.js](orbit.js)、[设计规范第 5 节](DESIGN.md) |
| 品牌标识、静帧、产品截图和团队照片 | [assets/](assets/) |

GitHub Pages 从 `main` 分支根目录发布，正式域名由 [CNAME](CNAME) 指定。宣传册 PDF 和 LaTeX 源码在[宣传册仓库](https://github.com/matrevi/matrevi-brochure)维护。

宣传册阅读页通过本地 PDF.js 连续展示 [PDF 文件](assets/brochure.pdf)。这个文件由宣传册仓库的发布工作流维护。将新版 `main.pdf` 推送到宣传册仓库的 `main` 分支后，工作流会自动同步并校验线上文件。

[单页介绍](assets/matrevi-one-page.pdf)单独发布。更新时从宣传册仓库复制同名 PDF 到本仓库的 `assets/`，在页脚“资料”中核对下载内容。
