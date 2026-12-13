---
title: DEBUG常用功能
date: 2018-02-12
tags: ["Debug", "Assembly"]
description: 本文介绍了在Windows 10系统中安装和使用汇编调试工具DEBUG的方法。内容包括通过DOSBox软件进行安装和配置，并详细讲解了DEBUG中的常用命令，如R（查看/修改寄存器）、D（查看内存）、E（修改内存）、U（反汇编）、T（单步执行）和A（写入汇编指令），并配有具体的使用实例截图，为汇编语言初学者提供了清晰的入门指导。
sidebar: false
outline: false
---

window 10中DEBUG的安装,以及DEBUG调试中一些常用的命令

## 1.安装

window 10中已经没有了Debug的调试工具，需要下载另外的软件

下载安装DOSBox.百度云下载地址：[DOSBOX](https://pan.baidu.com/s/1cC3cuy)  
下载后先安装DOSBox0.74-win32-installer.exe  
然后找到文件dos-box0.74.conf(`C:\Users\username\AppData\Local\DOSBox`)  
添加两行

```txt
MOUNT C E:\DEBUG                  # 将目录E:\DEBUG挂载为DOSBOX下的C:
set PATH=$PATH$;E:\DEBUG          # 将E:\DEBUG写入环境变量PATH中
```

并将下载的MASM.exe,LINK.exe,debug.exe三个文件放入目录`E:\DEBUG\`  
打开软件，输入`c:`就可以使用debug命令了

## 2.常用命令:

R命令：查看改变CPU寄存器的内容  
D命令：查看内存中的内容  
E命令：改写内存中的内容  
U命令：将内存中的机器指令翻译成汇编指令  
T命令：执行一条机器指令  
A命令：以汇编指令的格式在内存中写入一条机器指令  
Q命令：退出DEBUG调试

## 3.命令具体使用实例

### 3.1R命令

R命令：查看改变CPU寄存器的内容

```cmd
-r                          ;显示寄存器的值
-r reg                      ;改变寄存器reg的值
```

![img](./imgs/2_12_R命令.PNG)

### 3.2D命令

D命令：查看内存中的内容  
默认显示128字节的内容

```cmd
-d                            ;默认地址
-d 段地址:偏移地址            ;指定地址
-d 段地址:偏一偏二            ;两个地址间的内容
```

![img](./imgs/2_12_D命令.PNG)

### 3.3E命令

E命令：改写内存中的内容

```cmd
-e 起始地址 数据 数据 ...
-e 起始地址
```

![img](./imgs/2_12_E命令.PNG)

### 3.4U命令

U命令：将内存中的机器指令翻译成汇编指令  
与D命令有些类似  
![img](./imgs/2_12_U命令.PNG)

### 3.5T命令

T命令：执行内存中的一条机器指令  
指令位置由cs:ip确定  
![img](./imgs/2_12_T命令.PNG)

### 3.6A命令

A命令：以汇编指令的格式在内存中写入一条机器指令  
![img](./imgs/2_12_A命令.PNG)
