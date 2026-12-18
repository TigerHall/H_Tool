# H_Tool

[![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?style=flat-square&logo=github)](https://github.com/TigerHall/H_Tool)

自制的一些实用小工具集合。纯前端实现，本地处理，无需上传文件。

## 已完成工具

| 工具 | 说明 | 入口 |
| --- | --- | --- |
| PDF 批量打印 | 拖入多个 PDF 与图片，拖拽/键盘排序后合并打印；支持纸张方向、自动旋转、图片画质设置 | [page/print.html](page/print.html) |
| PDF 打印工具箱 | 小册子（骑马钉拼版）、海报切块、普通打印、直接打印四种模式；矢量优先输出，离线可用 | [page/booklet.html](page/booklet.html) |
| PDF 文字水印 | 批量中文水印，多条叠加，可调字号/透明度/角度/平铺间距，所见即所得预览 | [page/watermark.html](page/watermark.html) |
| 大疆无人机照片信息查看器 | 读取照片经纬度、拍摄高度、镜头朝向与相机参数，本地解析 EXIF；单文件 HTML | [page/drone.html](page/drone.html) |
| 水文 ADCP 数据提取 | 上传 TXT 格式的 ADCP 观测数据，自动提取整点流速、流向、层位数据 | [page/adcp.html](page/adcp.html) |
| Emoji Favicon 测试台 | 测量 emoji 最佳居中参数，一键生成可直接复制的 favicon 代码（内置 1640 个 emoji） | [page/favicon.html](page/favicon.html) |

所有工具由根目录 `index.html` 导航页统一入口，支持深浅色主题与自定义分组/排序。

## 访问方式

1. 腾讯云 EO：[https://tool.wzhky.com/](https://tool.wzhky.com/)
2. GitHub Pages：[https://tigerhall.github.io/H_Tool](https://tigerhall.github.io/H_Tool)
3. GitHub 项目地址：[https://github.com/TigerHall/H_Tool](https://github.com/TigerHall/H_Tool)
