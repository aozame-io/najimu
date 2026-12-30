## charts-histogram

显示各种大小的数字出现的次数：响应时间、订单金额。平均值会掩盖大多数很快、少数很慢的情况，而这里可以看到。

- `values` 是全部数字，由图表统计。`bins` 是已经统计好的数字
- `percentiles` 会画线：全部数字中有 95% 不超过 p95

## charts-histogram--counted

使用服务器已经统计好的数字。各区间的大小可以不同。
