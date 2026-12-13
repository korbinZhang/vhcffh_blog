---
title: scikit-learn 线性模型学习笔记
date: 2019-08-20
tags: ["scikit-learn", "Linear Model"]
description: 本文概述了scikit-learn库中的多种广义线性模型。内容从普通最小二乘法（LinearRegression）开始，依次介绍了岭回归（Ridge）、Lasso回归、多任务Lasso（MultiTaskLasso）、弹性网络（ElasticNet）以及多任务弹性网络（MultiTaskElasticNet）。文章对每种模型的目标函数进行了数学公式的展示，并解释了关键参数（如α和ρ）的作用，为理解和选择线性模型提供了清晰的指导。
sidebar: false
outline: false
---

> 注：在统计学中，“广义线性模型（GLM）”通常指指数族分布与关联函数建模（如 `LogisticRegression`、`PoissonRegressor`、`TweedieRegressor`）
>
> 在 `scikit-learn` 的 `linear_model` 模块中，通常将最小二乘及各类正则化回归统称为线性模型家族。

## 通用线性预测公式

```math
\hat{y}(w, x) = w_0 + w_1 x_1 + \dots + w_p x_p
```

- $w_0$：截距项（偏置）
- $w = (w_1, \dots, w_p)^\top$：特征权重系数向量
- $x = (x_1, \dots, x_p)^\top$：输入特征向量

## 单任务回归模型

### 1. 普通最小二乘法（OLS）

```math
\min_{w} \Vert Xw - y \Vert_2^2
```

- **对应类**：`LinearRegression`
- **特点**：
  - 无正则化惩罚，直接最小化残差平方和
  - 当特征存在高度共线性时，系数估计方差大、易过拟合

### 2. 岭回归（Ridge）

```math
\min_{w} \Vert Xw - y \Vert_2^2 + \alpha \Vert w \Vert_2^2
```

- **对应类**：`Ridge`、`RidgeCV`
- **参数说明**：
  - $\Vert w \Vert_2^2 = \sum_{j=1}^{p} w_j^2 = w^\top w$
  - $\alpha \ge 0$ 控制系数收缩强度
  - $\alpha$ 越大，权重向 $0$ 收缩得越多，模型对多重共线性的鲁棒性越强，但不会将系数压缩为严格 $0$。
- **交叉验证**：`RidgeCV` 默认使用高效留一交叉验证（LOO-CV，基于帽矩阵解析计算，属于广义交叉验证 GCV 思路的高效实现）。

### 3. Lasso 回归

```math
\min_{w} \frac{1}{2n_{\text{samples}}}\Vert Xw - y \Vert_2^2 + \alpha \Vert w \Vert_1
```

- **对应类**：`Lasso`、`lasso_path`、`LassoCV`、`LassoLarsCV`、`LassoLarsIC`
- **参数说明**：
  - $\Vert w \Vert_1 = \sum_{j=1}^p |w_j|$ 为 $L_1$ 范数
  - 由于 $L_1$ 惩罚在零点不可导且具有几何尖角，可将部分无关特征的系数直接置为 $0$，实现自动特征选择
- **路径与选参工具**：
  - `lasso_path`：沿正则化路径追踪系数变化
  - `LassoCV`：通过交叉验证在候选网格上选择 `alpha`
  - `LassoLarsCV` / `LassoLarsIC`：基于最小角回归（LARS）求解路径，分别通过交叉验证或信息准则选择模型

### 4. 弹性网络（ElasticNet）

```math
\min_{w} \frac{1}{2n_{\text{samples}}}\Vert Xw - y \Vert_2^2 + \alpha\rho\Vert w \Vert_1 + \frac{\alpha(1-\rho)}{2}\Vert w \Vert_2^2
```

- **对应类**：`ElasticNet`、`ElasticNetCV`
- **参数说明**：
  - $\alpha$：整体正则化强度。
  - $\rho$（对应参数 `l1_ratio`）：$L_1$ 与 $L_2$ 正则项的混合比例（范围 $[0, 1]$；$\rho = 1$ 等价于 `Lasso`，$\rho \to 0$ 接近 `Ridge`）。
  - `ElasticNetCV`：通过交叉验证联合确定 `l1_ratio` 与 `alpha`。

## 多任务回归模型

当存在多个相关的回归目标（目标为矩阵 $Y \in \mathbb{R}^{n \times k}$，权重为矩阵 $W \in \mathbb{R}^{p \times k}$）且希望**同一特征在所有任务上同步被选中或同步被剔除**时，可使用 $L_{2,1}$ 范数：

```math
\Vert A \Vert_{\text{Fro}} = \sqrt{\sum_{i,j} a_{ij}^2}, \qquad \Vert A \Vert_{21} = \sum_i \sqrt{\sum_j a_{ij}^2}
```

### 1. 多任务 Lasso（`MultiTaskLasso`）

```math
\min_{W} \frac{1}{2n_{\text{samples}}}\Vert XW - Y \Vert_{\text{Fro}}^2 + \alpha\Vert W \Vert_{21}
```

- 对权重矩阵 $W$ 的每一行计算 $L_2$ 范数后再求和，实现**行级稀疏**（整行特征系数同时趋零或保留）。

### 2. 多任务弹性网络（`MultiTaskElasticNet`）

```math
\min_{W} \frac{1}{2n_{\text{samples}}}\Vert XW - Y \Vert_{\text{Fro}}^2 + \alpha\rho\Vert W \Vert_{21} + \frac{\alpha(1-\rho)}{2}\Vert W \Vert_{\text{Fro}}^2
```

- 结合行级稀疏惩罚 $\Vert W \Vert_{21}$ 与 Frobenius 范数平方惩罚 $\Vert W \Vert_{\text{Fro}}^2$，兼顾特征筛选与多输出稳定性。

## 核心模型对比

| 模型 / 工具                   | 正则类型               | 特征选择（稀疏性） | 共线性处理         | 典型适用场景                         |
| :---------------------------- | :--------------------- | :----------------- | :----------------- | :----------------------------------- |
| `LinearRegression`            | 无                     | 否                 | 弱                 | 低维、特征较少且共线性弱             |
| `Ridge` / `RidgeCV`           | $L_2$                  | 否（平滑收缩）     | 强                 | 特征存在多重共线性，需保留全部特征   |
| `Lasso` / `LassoCV`           | $L_1$                  | 是（系数可为 0）   | 中（倾向选其一）   | 高维稀疏特征筛选、可解释性强         |
| `ElasticNet` / `ElasticNetCV` | $L_1 + L_2$            | 是                 | 强（相关特征成组） | 存在高度相关特征组且需特征选择       |
| `MultiTaskLasso`              | $L_{2,1}$              | 是（按特征行整行） | 中                 | 多任务联合回归，要求跨任务同步选特征 |
| `MultiTaskElasticNet`         | $L_{2,1} + \text{Fro}$ | 是（按特征行整行） | 强                 | 多任务联合回归，且特征间存在强相关   |
