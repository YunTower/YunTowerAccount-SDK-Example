<?php
use Yuntower\AccountSDK\SDK;

require_once __DIR__ . '/../vendor/autoload.php';

// 初始化SDK
$sdk = new SDK(
    'appid',
    'appsecret',
);

// 使用临时Code获取Access Token和Refresh Token
$response = $sdk->getUserToken('code');
$accessToken = $response['data']['access_token'];
$refreshToken = $response['data']['refresh_token'];

// 使用Access Token获取用户信息
$sdk->getUserInfo(access_token: $accessToken);

// 刷新Access Token
$sdk->refreshUserToken($refreshToken);

// 退出登录
$sdk->logout($accessToken);

// 修改昵称
$sdk->setUserNickname($accessToken, 'new nickname');

// 修改头像
$sdk->setUserAvatar($accessToken, 'F:/YunTower/YunTowerAccount/sdk/example/test.png');

// 处理异常
try {
    // 可能出现异常的代码
    // $sdk->getUserToken($code);
    // ...
} catch (Yuntower\AccountSDK\Exception\AccountException $e) {
    echo 'Account Exception: ' . $e->getMessage();
} catch (Exception $e) {
    echo 'General Exception: ' . $e->getMessage();
}