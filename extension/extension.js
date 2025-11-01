const vscode = require('vscode');
const axios = require('axios');

let trackingInterval = null;
let activityData = {};
let lastEditTime = Date.now();
let statusBarItem = null;

function activate(context) {
  console.log('CodeTrackr extension is now active');

  // Create status bar item
  statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  statusBarItem.text = '$(clock) CodeTrackr: Ready';
  statusBarItem.show();
  context.subscriptions.push(statusBarItem);

  // Start tracking command
  let startCommand = vscode.commands.registerCommand('codetrackr.startTracking', () => {
    startTracking();
    vscode.window.showInformationMessage('CodeTrackr: Tracking started');
  });

  // Stop tracking command
  let stopCommand = vscode.commands.registerCommand('codetrackr.stopTracking', () => {
    stopTracking();
    vscode.window.showInformationMessage('CodeTrackr: Tracking stopped');
  });

  // Configure command
  let configureCommand = vscode.commands.registerCommand('codetrackr.configure', async () => {
    const token = await vscode.window.showInputBox({
      prompt: 'Enter your CodeTrackr authentication token',
      password: true
    });

    if (token) {
      const config = vscode.workspace.getConfiguration('codetrackr');
      await config.update('token', token, vscode.ConfigurationTarget.Global);
      vscode.window.showInformationMessage('CodeTrackr token saved successfully');
    }
  });

  context.subscriptions.push(startCommand, stopCommand, configureCommand);

  // Track document changes
  vscode.workspace.onDidChangeTextDocument((event) => {
    if (event.document.uri.scheme === 'file') {
      lastEditTime = Date.now();
      trackActivity(event.document);
    }
  });

  // Start automatic tracking
  startTracking();
}

function startTracking() {
  if (trackingInterval) {
    return; // Already tracking
  }

  const config = vscode.workspace.getConfiguration('codetrackr');
  const intervalMinutes = config.get('trackingInterval') || 5;

  trackingInterval = setInterval(() => {
    sendActivityData();
  }, intervalMinutes * 60 * 1000);

  statusBarItem.text = '$(pulse) CodeTrackr: Active';
  statusBarItem.tooltip = 'Tracking your coding activity';
}

function stopTracking() {
  if (trackingInterval) {
    clearInterval(trackingInterval);
    trackingInterval = null;
  }

  statusBarItem.text = '$(circle-slash) CodeTrackr: Stopped';
  statusBarItem.tooltip = 'Click to start tracking';
}

function trackActivity(document) {
  const languageId = document.languageId;
  const now = Date.now();

  // Only count if edit was recent (within last 5 minutes)
  if (now - lastEditTime < 5 * 60 * 1000) {
    if (!activityData[languageId]) {
      activityData[languageId] = 0;
    }
    // Increment by 1 minute for each edit session
    activityData[languageId] += 1;
  }
}

async function sendActivityData() {
  if (Object.keys(activityData).length === 0) {
    return; // No activity to send
  }

  const config = vscode.workspace.getConfiguration('codetrackr');
  const apiUrl = config.get('apiUrl') || 'http://localhost:3001';
  const token = config.get('token');

  if (!token) {
    vscode.window.showWarningMessage('CodeTrackr: Please configure your authentication token');
    return;
  }

  try {
    // Send each language's activity
    for (const [language, duration] of Object.entries(activityData)) {
      await axios.post(
        `${apiUrl}/api/logs`,
        {
          language,
          duration
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
    }

    // Clear activity data after successful send
    const totalMinutes = Object.values(activityData).reduce((sum, val) => sum + val, 0);
    activityData = {};
    
    statusBarItem.text = `$(check) CodeTrackr: Synced ${totalMinutes}min`;
    setTimeout(() => {
      statusBarItem.text = '$(pulse) CodeTrackr: Active';
    }, 3000);

    console.log('CodeTrackr: Activity data sent successfully');
  } catch (error) {
    console.error('CodeTrackr: Failed to send activity data:', error.message);
    
    if (error.response?.status === 401) {
      vscode.window.showErrorMessage('CodeTrackr: Invalid token. Please reconfigure.');
    } else {
      vscode.window.showErrorMessage('CodeTrackr: Failed to sync data');
    }
  }
}

function deactivate() {
  if (trackingInterval) {
    clearInterval(trackingInterval);
  }
  // Send any remaining data
  sendActivityData();
}

module.exports = {
  activate,
  deactivate
};
