import * as vscode from 'vscode';

interface WebFileDocument extends vscode.CustomDocument {
    url: string;
}

class WebFileDocumentImpl implements WebFileDocument {
    constructor(
        public readonly uri: vscode.Uri,
        public url: string
    ) {}

    dispose(): void {
        // Cleanup if needed
    }
}

export class WebFileEditorProvider implements vscode.CustomReadonlyEditorProvider<WebFileDocument> {
    private static readonly viewType = 'webFileViewer.webFile';
    private webviewPanels: Map<string, vscode.WebviewPanel> = new Map();

    constructor(private readonly context: vscode.ExtensionContext) {}

    async openCustomDocument(
        uri: vscode.Uri,
        openContext: vscode.CustomDocumentOpenContext,
        token: vscode.CancellationToken
    ): Promise<WebFileDocument> {
        const fileData = await vscode.workspace.fs.readFile(uri);
        const text = Buffer.from(fileData).toString('utf8');
        
        try {
            const json = JSON.parse(text);
            return new WebFileDocumentImpl(uri, json.url || '');
        } catch (error) {
            return new WebFileDocumentImpl(uri, '');
        }
    }

    async resolveCustomEditor(
        document: WebFileDocument,
        webviewPanel: vscode.WebviewPanel,
        token: vscode.CancellationToken
    ): Promise<void> {
        // 保存 webview panel 引用
        this.webviewPanels.set(document.uri.toString(), webviewPanel);

        // 当 panel 关闭时清理引用
        webviewPanel.onDidDispose(() => {
            this.webviewPanels.delete(document.uri.toString());
        });

        // 配置 webview
        webviewPanel.webview.options = {
            enableScripts: true,
            enableForms: true,
        };

        // 如果没有 URL，提示用户输入
        if (!document.url) {
            const newUrl = await vscode.window.showInputBox({
                prompt: 'Enter the URL for the web file',
                placeHolder: 'https://example.com',
                validateInput: (value: string) => {
                    if (!value) {
                        return 'URL cannot be empty';
                    }
                    try {
                        new URL(value);
                        return null;
                    } catch {
                        return 'Please enter a valid URL';
                    }
                }
            });

            if (newUrl) {
                const newContent = JSON.stringify({ url: newUrl }, null, 2);
                await vscode.workspace.fs.writeFile(document.uri, Buffer.from(newContent, 'utf8'));
                document.url = newUrl;
            } else {
                webviewPanel.webview.html = this.getEmptyHtml();
                return;
            }
        }

        // 设置 webview 内容
        webviewPanel.webview.html = this.getWebviewContent(document.url);

        // 监听来自 webview 的消息
        webviewPanel.webview.onDidReceiveMessage(
            async (message: any) => {
                switch (message.type) {
                    case 'error':
                        vscode.window.showErrorMessage(message.text);
                        return;
                    case 'setUrl':
                        try {
                            const newContent = JSON.stringify({ url: message.url }, null, 2);
                            await vscode.workspace.fs.writeFile(document.uri, Buffer.from(newContent, 'utf8'));
                            vscode.window.showInformationMessage('URL saved successfully!');
                            
                            // 重新加载编辑器
                            await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
                            await vscode.commands.executeCommand('vscode.open', document.uri);
                        } catch (error) {
                            vscode.window.showErrorMessage(`Failed to save URL: ${error}`);
                        }
                        return;
                    case 'ready':
                        // Webview 已准备好，可以发送命令
                        return;
                }
            },
            undefined,
            this.context.subscriptions
        );
    }

    private getWebviewContent(url: string): string {
        return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Web File Viewer</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        html, body {
            width: 100%;
            height: 100%;
            overflow: hidden;
        }
        #content {
            width: 100%;
            height: 100vh;
            display: flex;
            flex-direction: column;
        }
        iframe {
            flex: 1;
            width: 100%;
            height: 100%;
            border: none;
            display: block;
        }
    </style>
</head>
<body>
    <div id="content">
        <iframe id="webFrame" 
                src="${this.escapeHtml(url)}" 
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-modals allow-downloads allow-pointer-lock"
                allow="accelerometer; camera; microphone; geolocation; payment; usb; vr; xr-spatial-tracking"
        ></iframe>
    </div>
    <script>
        const vscode = acquireVsCodeApi();
        const iframe = document.getElementById('webFrame');
        
        // 通知扩展 webview 已准备好
        vscode.postMessage({ type: 'ready' });
        
        // 监听来自扩展的消息
        window.addEventListener('message', event => {
            const message = event.data;
            console.log('Received message:', message);
            
            if (message.command === 'refresh') {
                console.log('Refreshing iframe');
                // 通过改变 src 来刷新
                const currentSrc = iframe.src;
                iframe.src = 'about:blank';
                setTimeout(() => {
                    iframe.src = currentSrc;
                }, 10);
            }
        });
    </script>
</body>
</html>`;
    }

    private getEmptyHtml(): string {
        return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Web File Viewer</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        html, body {
            width: 100%;
            height: 100%;
            overflow: hidden;
        }
        #content {
            width: 100%;
            height: 100vh;
            display: flex;
            flex-direction: column;
        }
        .error-container {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-family: var(--vscode-font-family);
            color: var(--vscode-foreground);
            padding: 20px;
            text-align: center;
        }
        .error-icon {
            font-size: 48px;
            margin-bottom: 16px;
        }
        .url-form {
            margin-top: 24px;
            width: 100%;
            max-width: 500px;
        }
        .input-group {
            display: flex;
            gap: 8px;
            margin-bottom: 12px;
        }
        .url-input {
            flex: 1;
            padding: 8px 12px;
            font-size: 14px;
            font-family: var(--vscode-font-family);
            background-color: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border: 1px solid var(--vscode-input-border);
            border-radius: 2px;
            outline: none;
        }
        .url-input:focus {
            border-color: var(--vscode-focusBorder);
        }
        .submit-btn {
            padding: 8px 20px;
            font-size: 14px;
            font-family: var(--vscode-font-family);
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            border-radius: 2px;
            cursor: pointer;
            outline: none;
        }
        .submit-btn:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
        .submit-btn:active {
            opacity: 0.8;
        }
        .hint-text {
            font-size: 12px;
            color: var(--vscode-descriptionForeground);
            margin-top: 8px;
        }
        .error-message {
            color: var(--vscode-errorForeground);
            font-size: 12px;
            margin-top: 8px;
            display: none;
        }
    </style>
</head>
<body>
    <div id="content">
        <div class="error-container">
            <div class="error-icon">🌐</div>
            <h2>No URL configured</h2>
            <p>Enter a URL to display the webpage</p>
            <form class="url-form" id="urlForm">
                <div class="input-group">
                    <input 
                        type="text" 
                        class="url-input" 
                        id="urlInput" 
                        placeholder="https://example.com"
                        autofocus
                    />
                    <button type="submit" class="submit-btn">Open</button>
                </div>
                <div class="hint-text">Enter a valid URL starting with http:// or https://</div>
                <div class="error-message" id="errorMessage"></div>
            </form>
        </div>
    </div>
    <script>
        const vscode = acquireVsCodeApi();
        
        const urlForm = document.getElementById('urlForm');
        if (urlForm) {
            urlForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const urlInput = document.getElementById('urlInput');
                const errorMessage = document.getElementById('errorMessage');
                const url = urlInput.value.trim();

                if (!url) {
                    errorMessage.textContent = 'Please enter a URL';
                    errorMessage.style.display = 'block';
                    return;
                }

                try {
                    new URL(url);
                    vscode.postMessage({
                        type: 'setUrl',
                        url: url
                    });
                    errorMessage.style.display = 'none';
                } catch (err) {
                    errorMessage.textContent = 'Please enter a valid URL (e.g., https://example.com)';
                    errorMessage.style.display = 'block';
                }
            });
        }
    </script>
</body>
</html>`;
    }

    private escapeHtml(text: string): string {
        const map: { [key: string]: string } = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    // 编辑 URL 的方法
    public async editUrl() {
        const activeTab = vscode.window.tabGroups.activeTabGroup.activeTab;
        if (!activeTab || !activeTab.input) {
            return;
        }

        const input = activeTab.input as any;
        const uri = input.uri;
        
        if (!uri || !uri.path.endsWith('.web')) {
            return;
        }

        try {
            const fileData = await vscode.workspace.fs.readFile(uri);
            const text = Buffer.from(fileData).toString('utf8');
            let currentUrl = '';
            
            try {
                const json = JSON.parse(text);
                currentUrl = json.url || '';
            } catch (error) {
                // 文件内容可能为空或格式错误
            }

            const newUrl = await vscode.window.showInputBox({
                prompt: 'Enter the URL for the web file',
                value: currentUrl,
                placeHolder: 'https://example.com',
                validateInput: (value: string) => {
                    if (!value) {
                        return 'URL cannot be empty';
                    }
                    try {
                        new URL(value);
                        return null;
                    } catch {
                        return 'Please enter a valid URL';
                    }
                }
            });

            if (newUrl !== undefined) {
                const newContent = JSON.stringify({ url: newUrl }, null, 2);
                await vscode.workspace.fs.writeFile(uri, Buffer.from(newContent, 'utf8'));
                
                vscode.window.showInformationMessage('URL updated successfully!');
                
                // 重新加载编辑器
                await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
                await vscode.commands.executeCommand('vscode.open', uri);
            }
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to edit URL: ${error}`);
        }
    }

    // 刷新页面
    public async refresh() {
        console.log('Refresh command called');
        const panel = this.getActiveWebviewPanel();
        if (panel) {
            console.log('Sending refresh message to webview');
            await panel.webview.postMessage({ command: 'refresh' });
        } else {
            console.log('No active webview panel found');
            vscode.window.showWarningMessage('No active web file editor');
        }
    }

    // 获取当前活动的 webview panel
    private getActiveWebviewPanel(): vscode.WebviewPanel | undefined {
        const activeTab = vscode.window.tabGroups.activeTabGroup.activeTab;
        if (!activeTab || !activeTab.input) {
            return undefined;
        }

        const input = activeTab.input as any;
        const uri = input.uri;
        
        if (!uri || !uri.path.endsWith('.web')) {
            return undefined;
        }

        return this.webviewPanels.get(uri.toString());
    }
}
