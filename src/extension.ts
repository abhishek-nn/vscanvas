// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';

let currentPanel: vscode.WebviewPanel | undefined;
// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "vscanvas" is now active!');
	console.log('Congratulations, your extension "vscanvas" is now active!');
	console.log('Congratulations, your extension "vscanvas" is now active!');

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json
	const disposable = vscode.commands.registerCommand('vscanvas.helloWorld', () => {
		// The code you place here will be executed every time your command is executed
		// Display a message box to the user
		vscode.window.showInformationMessage('Hello World from vscanvas!');
	});

	context.subscriptions.push(disposable);

	  // Open Canvas
  context.subscriptions.push(
    vscode.commands.registerCommand('canvas.open', () => {
      if (currentPanel) {
        currentPanel.reveal(vscode.ViewColumn.One);
        return;
      }

      currentPanel = vscode.window.createWebviewPanel(
        'canvas',
        'Code Canvas',
        vscode.ViewColumn.One,
        {
          enableScripts: true,
          retainContextWhenHidden: true,
          localResourceRoots: [
            vscode.Uri.joinPath(context.extensionUri, 'media')
          ]
        }
      );

      currentPanel.webview.html = getHtml(currentPanel.webview, context.extensionUri);

      // Listen to messages from webview
      currentPanel.webview.onDidReceiveMessage(async (msg) => {

        if (msg.type === 'openFile') {
          const doc = await vscode.workspace.openTextDocument(msg.path);
          vscode.window.showTextDocument(doc);
        }

      });

      currentPanel.onDidDispose(() => {
        currentPanel = undefined;
      });

    })
  );

  // Add Snippet from editor
  context.subscriptions.push(
    vscode.commands.registerCommand('canvas.addSnippet', async () => {

      if (!currentPanel) {
        vscode.window.showErrorMessage("Open canvas first");
        return;
      }

      const editor = vscode.window.activeTextEditor;
      if (!editor) {return;}

      const selection = editor.selection;
      const code = editor.document.getText(selection);

      currentPanel.webview.postMessage({
        type: 'snippet',
        code,
        file: editor.document.uri.fsPath
      });

    })
  );
}
function getHtml(webview: vscode.Webview, extensionUri: vscode.Uri) {

  const scriptUri = webview.asWebviewUri(
    vscode.Uri.joinPath(extensionUri, 'media', 'main.js')
  );

  return `
  <!DOCTYPE html>
  <html>
  <body style="margin:0;padding:0;overflow:hidden;background:#1e1e1e;">
    <canvas id="canvas"></canvas>
    <script src="${scriptUri}"></script>
  </body>
  </html>
  `;
}
// This method is called when your extension is deactivated
export function deactivate() {}
