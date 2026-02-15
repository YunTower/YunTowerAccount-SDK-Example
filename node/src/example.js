import SDK, {
  YunTowerAccountSDKError,
} from "@yuntower/yuntower-account-node-sdk";

// 初始化 SDK
const sdk = new SDK("appid", "appsecret");

// 使用授权码换取 Access Token 和 Refresh Token
const tokenRes = await sdk.getUserToken("auth code");

console.log(tokenRes);
const accessToken = tokenRes.data.access_token;

try {
  // 使用 Access Token 获取用户信息
  const userRes = await sdk.getUserInfo(accessToken);
  console.log(userRes);

  // 刷新 Access Token
  const refreshRes = await sdk.refreshUserToken("refresh_token");
  console.log(refreshRes);

  // 退出登录
  await sdk.logout(accessToken);

  // 设置昵称（1–64 字符）
  const nicknameRes = await sdk.setUserNickname(accessToken, "new nickname");
  console.log(nicknameRes);

  // 设置头像（本地路径或 Buffer，≤15MB）
  const avatarRes = await sdk.setUserAvatar(accessToken, "~/test.png");
  console.log(avatarRes);
} catch (err) {
  console.error(YunTowerAccountSDKError.format(err));
}
