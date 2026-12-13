---
title: mathjax配置问题
date: 2019-08-10
tags: ["MathJax", "Hexo"]
description: 本文解决了在使用Hexo时MathJax无法正确渲染单行公式的问题。文章指出，MathJax自2.3版本后配置方式发生变化，旧的`MathJax.Hub.Config`配置不再适用。文中提供了新的配置方法，即使用`window.MathJax`对象进行设置，并提及了解决Hexo默认转义问题的方法，确保公式能正确显示。
sidebar: false
outline: false
---

使用hexo时，想要实现网页中公式的渲染  
发现不管怎么改，都不能渲染单行公式  
最后发现是在mathjax的2.3版本以后，配置方法变了

mathjax的配置方法

一般网上大部分的mathjax的配置如下

```html
<script type="text/x-mathjax-config">
  MathJax.Hub.Config({
    tex2jax: {
      inlineMath: [ ['$','$'], ["\\(","\\)"] ],
      processEscapes: true
    }
  });
</script>
<script
  type="text/javascript"
  src="path-to-MathJax/MathJax.js?config=TeX-AMS_HTML"
></script>
```

其中配置中这一句主要是增加对单行公式的渲染

```json
inlineMath: [ ['$','$'], ["\\(","\\)"] ],
```

有时候会发现无论如修改单行公式总是不能渲染  
原因是在mathjax的2.3版本以后，应该这样配置

```html
<script type="text/javascript">
  window.MathJax = {
    tex2jax: {
      inlineMath: [
        ["$", "$"],
        ["\\(", "\\)"],
      ],
      processEscapes: true,
    },
  };
</script>
<script
  type="text/javascript"
  src="path-to-MathJax/MathJax.js?config=TeX-AMS_HTML"
></script>
```

对于`hexo`默认转义规则使单行公式显示错误的问题,查看[这篇博客](https://ranmaosong.github.io/2017/11/29/hexo-support-mathjax/)

## 参考资料

1. <https://docs.mathjax.org/en/latest/configuration.html>
