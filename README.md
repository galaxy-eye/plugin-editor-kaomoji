# 颜文字表情选择器 (editor-kaomoji)

为 Halo 的默认富文本编辑器提供一个颜文字（文字表情/Kaomoji）选择器。

## 功能

- 在编辑器中输入 `/` 打开指令面板，搜索并选择「颜文字」即可插入颜文字。
- 在编辑器中输入 `:` 加上关键词（支持中文，例如 `:高兴`）可以搜索并插入颜文字。
- 颜文字数据按分类整理（常用、高兴、卖萌、震惊、生气、无奈……共 23 类 / 488 条），每个颜文字附带含义说明，可用于搜索。

## 预览

参考本项目 `images/` 目录下的截图（构建完成后可自行补充）。

## 数据来源

颜文字及其分类、含义说明来自 [在线颜文字大全](https://www.lddgo.net/common/emoticons)。
数据已抓取并固化到 `ui/src/editor/emoji-data.generated.json`，可随时运行下方命令重新生成：

```bash
cd ui && pnpm run generate-kaomoji-data
```

原始网页快照保存在 `ui/src/editor/kaomoji-source.html`，生成脚本为 `ui/scripts/generate-kaomoji-data.mjs`。

## 开发环境

- Java 21+
- Node.js ^20.19.0 或 >=22.12.0
- pnpm 10

## 开发

```bash
git clone <your-repo> && cd plugin-editor-kaomoji

# 构建并启动一个 Docker 容器（需要 Docker / OrbStack）
./gradlew haloServer

# 启动 UI 开发
cd ui && pnpm dev
```

## 构建

```bash
./gradlew build
```

构建产物位于 `build/libs/plugin-editor-kaomoji-*.jar`，直接到 Halo 后台「插件」页面安装即可。

## 安装与使用

1. 在 Halo 后台「插件」页面上传构建出的 `.jar` 并启动。
2. 进入文章编辑页面，输入 `/` 选择「颜文字」，或输入 `:关键词` 搜索插入。

## License

[GPL-3.0](LICENSE)
