import * as vscode from 'vscode';
import { WebFileEditorProvider } from './webFileEditorProvider';

export function activate(context: vscode.ExtensionContext) {
    console.log('Web File Viewer extension is now active!');

    // 注册自定义编辑器
    const provider = new WebFileEditorProvider(context);
    context.subscriptions.push(
        vscode.window.registerCustomEditorProvider(
            'webFileViewer.webFile',
            provider,
            {
                webviewOptions: {
                    retainContextWhenHidden: true,
                },
                supportsMultipleEditorsPerDocument: false,
            }
        )
    );

    // 注册编辑 URL 命令
    context.subscriptions.push(
        vscode.commands.registerCommand('webFileViewer.editUrl', async () => {
            provider.editUrl();
        })
    );

    // 注册刷新命令
    context.subscriptions.push(
        vscode.commands.registerCommand('webFileViewer.refresh', async () => {
            provider.refresh();
        })
    );
}

export function deactivate() {}
