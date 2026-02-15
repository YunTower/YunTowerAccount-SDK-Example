const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const {
  default: YunTowerAccountElectronSDK,
  YunTowerAccountSDKError,
} = require("@yuntower/yuntower-account-electron-sdk");

const APP_ID = "appid";
const APP_SECRET =
  "appsecret"; // 注意：APP_SECRET 是敏感信息，生产环境请勿直接在前端代码中使用，建议通过后端接口调用 SDK 来完成相关操作
const REDIRECT_URL = "myapp://callback"; // 可以是任意回调地址，如: myapp://example/callback
const PROTOCOL = "myapp"; // URL 方案，如: myapp

const sdk = new YunTowerAccountElectronSDK(APP_ID, APP_SECRET, {
  redirectUrl: REDIRECT_URL,
  protocol: PROTOCOL,
  scope: "user:profile,user:email",
});

// 必须在 app.ready 之前注册 URL 方案
if (process.defaultApp && process.argv.length >= 2) {
  sdk.install(app, process.execPath, [path.resolve(process.argv[1])]);
} else {
  sdk.install(app);
}

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
  process.exit(0);
}

let mainWindow = null;

app.whenReady().then(() => {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.loadFile("index.html");
  if (process.env.NODE_ENV === "development") {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    app.whenReady().then(() => {});
  }
});

// 渲染进程点击「登录」时发起授权，并将结果通过 IPC 回传
ipcMain.on("start-oauth", async () => {
  if (mainWindow) {
    mainWindow.webContents.send("oauth-started");
  }

  try {
    const { token, user } = await sdk.launchAuthorization({
      scope: "user:profile,user:email",
      fetchUser: true,
    });
    if (mainWindow) {
      mainWindow.webContents.send("oauth-success", { token, user });
    }
  } catch (err) {
    if (mainWindow) {
      const message =
        YunTowerAccountSDKError.format != null
          ? YunTowerAccountSDKError.format(err)
          : (err && err.message ? err.message : String(err));
      mainWindow.webContents.send("oauth-error", { message });
    }
  }
});

// 修改昵称
ipcMain.handle("set-nickname", async (_event, { accessToken, nickname }) => {
  return sdk.setUserNickname(accessToken, nickname);
});

// 上传头像
ipcMain.handle("set-avatar", async (_event, { accessToken }) => {
  if (!mainWindow) return { code: 500, msg: "窗口未就绪" };
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: "选择头像图片",
    properties: ["openFile"],
    filters: [
      { name: "图片", extensions: ["jpg", "jpeg", "png", "webp"] },
    ],
  });
  if (canceled || !filePaths.length) {
    return { canceled: true };
  }
  return sdk.setUserAvatar(accessToken, filePaths[0]);
});
