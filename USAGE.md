# 使用指南

## 安装和开发

### 1. 安装依赖
```bash
npm install
```

### 2. 编译项目
```bash
npm run compile
```

### 3. 测试插件
按 `F5` 或在调试面板中选择 "Run Extension" 启动扩展开发宿主窗口。

## 使用方法

### 创建 .web 文件

1. 在工作区中创建一个新文件,扩展名为 `.web`
2. 文件内容为 JSON 格式:
```json
{
  "url": "https://www.example.com"
}
```

### 查看网页

打开 `.web` 文件后,VS Code 会自动使用自定义编辑器显示网页内容。

### 编辑 URL

有两种方式可以编辑网页 URL:

#### 方式 1: 使用编辑按钮
1. 打开 `.web` 文件
2. 点击编辑器标题栏右上角的编辑图标 (✏️)
3. 在弹出的输入框中输入新的 URL
4. 按回车确认

#### 方式 2: 直接编辑文件
1. 右键点击 `.web` 文件
2. 选择 "打开方式" -> "文本编辑器"
3. 直接编辑 JSON 内容
4. 保存并重新用自定义编辑器打开

## 示例

项目中包含了一个 `example.web` 文件,内容如下:
```json
{
  "url": "https://www.github.com"
}
```

打开这个文件即可看到 GitHub 网站。

## 注意事项

1. URL 必须是有效的网址格式 (以 http:// 或 https:// 开头)
2. 某些网站可能因为安全策略无法在 iframe 中显示
3. 网页在 iframe 中运行,具有一定的沙箱限制

## 打包发布

```bash
# 安装 vsce
npm install -g @vscode/vsce

# 打包
vsce package

# 这会生成一个 .vsix 文件,可以手动安装到 VS Code 中
```
