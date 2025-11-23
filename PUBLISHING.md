# 发布 VS Code 插件到官方市场

## 步骤 1: 准备账户

### 1.1 创建 Azure DevOps 组织
1. 访问 https://dev.azure.com
2. 使用 Microsoft 账户登录
3. 创建一个新组织(Organization)

### 1.2 创建 Personal Access Token (PAT)
1. 在 Azure DevOps 中,点击右上角用户图标
2. 选择 "Personal access tokens"
3. 点击 "+ New Token"
4. 设置:
   - **Name**: VSCode Extension Publishing
   - **Organization**: 选择你的组织
   - **Expiration**: 建议 90 天或自定义
   - **Scopes**: 选择 "Custom defined"
   - 勾选 **Marketplace** > **Manage** (完全访问权限)
5. 点击 "Create" 并**保存生成的 Token**(只显示一次)

### 1.3 创建发布者账户
1. 访问 https://marketplace.visualstudio.com/manage
2. 点击 "Create publisher"
3. 填写:
   - **ID**: 发布者唯一标识(小写字母、数字、连字符)
   - **Name**: 显示名称
   - **Email**: 联系邮箱
4. 创建后,记住你的 publisher ID

## 步骤 2: 更新项目配置

### 2.1 修改 package.json
将 `package.json` 中的 `publisher` 字段改为你的 publisher ID:
```json
{
  "publisher": "your-publisher-id"
}
```

### 2.2 添加图标 (可选但推荐)
- 在项目根目录添加 `icon.png` (128x128 像素)
- 在 `package.json` 中已配置: `"icon": "icon.png"`

### 2.3 添加 LICENSE 文件
创建 `LICENSE` 文件,推荐使用 MIT License

### 2.4 完善 README.md
确保 README 包含:
- 功能介绍
- 使用方法
- 截图演示
- 安装说明

## 步骤 3: 构建和测试

```bash
# 安装依赖
npm install

# 编译
npm run compile

# 本地测试
# 按 F5 在扩展开发主机中测试
```

## 步骤 4: 打包插件

### 4.1 安装 vsce
```bash
npm install -g @vscode/vsce
```

### 4.2 登录发布者账户
```bash
vsce login your-publisher-id
```
输入之前创建的 Personal Access Token

### 4.3 打包
```bash
vsce package
```
这会生成一个 `.vsix` 文件,例如 `vsc-web-file-0.0.1.vsix`

## 步骤 5: 发布到市场

### 方式 1: 使用命令行发布
```bash
vsce publish
```

### 方式 2: 手动上传
1. 访问 https://marketplace.visualstudio.com/manage/publishers/your-publisher-id
2. 点击 "+ New extension" > "Visual Studio Code"
3. 上传 `.vsix` 文件

## 步骤 6: 版本更新

### 修改版本号
```bash
# 补丁版本 (0.0.1 -> 0.0.2)
vsce publish patch

# 小版本 (0.0.1 -> 0.1.0)
vsce publish minor

# 大版本 (0.0.1 -> 1.0.0)
vsce publish major

# 指定版本
vsce publish 1.0.0
```

## 常见问题

### Q: 发布失败提示缺少字段
A: 确保 `package.json` 包含以下必要字段:
- `name`
- `displayName`
- `description`
- `version`
- `publisher`
- `engines.vscode`
- `repository` (推荐)
- `license` (推荐)

### Q: 如何撤销发布?
A: 访问 https://marketplace.visualstudio.com/manage ,找到你的插件,点击 "Unpublish"

### Q: 如何查看插件统计?
A: 在 marketplace 管理页面可以看到下载量、评分等数据

## 检查清单

发布前确认:
- [ ] `publisher` 字段已设置
- [ ] 版本号符合语义化版本规范
- [ ] README.md 完整清晰
- [ ] 添加了 LICENSE 文件
- [ ] 添加了插件图标 (可选)
- [ ] 在本地测试通过
- [ ] 编译无错误 (`npm run compile`)
- [ ] `.vscodeignore` 配置正确,排除不必要的文件

## 更多资源

- [官方发布文档](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)
- [Marketplace 管理页面](https://marketplace.visualstudio.com/manage)
- [扩展清单参考](https://code.visualstudio.com/api/references/extension-manifest)
