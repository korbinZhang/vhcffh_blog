---
title: 搬瓦工安装ss并加速
date: 2017-08-03
tags: ["VPS", "Linux", "Shadowsocks"]
description: 本文介绍了在搬瓦工（Bandwagon Host）VPS上安装并优化Shadowsocks（SS）的几种方法。文章首先不推荐使用搬瓦工后台自带的一键安装，因为它速度较慢。接着，重点推荐使用shell脚本进行安装，并分别给出了安装ShadowsocksR（速度快，推荐）和Shadowsocks-Go版本的命令。此外，还涵盖了服务的启动、停止、重启等管理命令，修改配置文件以支持多用户的方法，以及解决CentOS默认未安装wget等常见问题的步骤。
sidebar: false
outline: false
---

通过搬瓦工的VPS安装ss的几种方法

搬瓦工（BandwagonHost）是美国IT7公司旗下的一家提供便宜年付OVZ架构的VPS主机方案的服务商。价格便宜、且依托的商家比较靠谱，具有较高的性价比。拿来搭个FQ是非常合适的，做个小站也是可以的。

## 1.购买地址

> 搬瓦工所有配置及购买地址:<https://bandwagonhost.com/aff.php?aff=17697>
> 以前有小内存的VPS年费三刀，很便宜，但现在没有了，缺货，连521M的有时候也会缺货，看来挺火的。

## 2.安装Shadowsocks

### 2.1搬瓦工后台一键安装(不推荐)

登录账号-\>Client Area-\>Services-\>My Services-\>KiwiVM Control Panel\
来到管理面板，点击 Shadowsocks Server 就可以一键安装 Shadowsocks\
测试过它自带的一键安装，速度太慢，yotube视频看不了，有点慢。

### 2.2使用shell脚本安装(推荐)

#### 2.2.1安装shadowsoksR

Shadowsocks的一个分支，比较不错。但是默认是 aes-256-cfb 加密，如果需要
chacha20 加密，需要手动切换。

```bash
wget --no-check-certificate https://raw.githubusercontent.com/teddysun/shadowsocks_install/master/shadowsocksR.sh
chmod +x shadowsocksR.sh
./shadowsocksR.sh 2>&1 | tee shadowsocksR.log
```

安装成功需要等几分钟\
这个速度可以看yotube无压力

卸载方法：\
使用 root 用户登录，运行以下命令：

```bash
./shadowsocksR.sh uninstall
```

安装完成后即已后台启动 ShadowsocksR,运行：

```bash
/etc/init.d/shadowsocks status
```

可以查看 ShadowsocksR 进程是否已经启动。\
本脚本安装完成后，已将 ShadowsocksR 自动加入开机自启动。

其它命令：\
启动：/etc/init.d/shadowsocks start\
停止：/etc/init.d/shadowsocks stop\
重启：/etc/init.d/shadowsocks restart\
状态：/etc/init.d/shadowsocks status

配置文件路径：/etc/shadowsocks.json\
日志文件路径：/var/log/shadowsocks.log\
代码安装目录：/usr/local/shadowsocks

#### 2.2.2安装shadowsocks-go版本

据说有buff，比python版Shadowsocks要快：

```bash
wget --no-check-certificate https://raw.githubusercontent.com/teddysun/shadowsocks_install/master/shadowsocks-go.sh
chmod +x shadowsocks-go.sh
./shadowsocks-go.sh 2>&1 | tee shadowsocks-go.log
```

#### 2.2.3其他版本Shadowsocks一键安装：

来自 teddysun：<https://github.com/teddysun/shadowsocks_install>

## 3.遇到的一些问题

### 3.1搬瓦工默认系统Centos没有wget命令需要安装

安装命令:

```bash
yum -y install wget
```

### 3.2关于配置多用户

```bash
vi /etc/shadowsocks.json
```

只需要在port\_password项下添加"端口号":"密码"

```json
{
    "server":"0.0.0.0",
    "server_ipv6":"[::]",
    "local_address":"127.0.0.1",
    "local_port":1080,
    "port_password":{
        "12345": "123456",
        "23456": "123456"
    },
    "timeout":120,
    "method":"aes-256-cfb",
    "protocol":"origin",
    "protocol_param":"",
    "obfs":"plain",
    "obfs_param":"",
    "redirect":"",
    "dns_ipv6":false,
    "fast_open":false,
    "workers":1
}
```

## 参考资料

1.<https://blog.kuoruan.com/48.html>
