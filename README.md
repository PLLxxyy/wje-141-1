# 消防物资仓库管理系统

消防物资仓库管理系统，用于管理消防物资的入库、出库、盘点和日志追踪。支持物资分类管理、有效期预警、库存盘点差异标记等功能。

## 技术栈

- **前端**：Vite + React 18 + TypeScript（端口 5173）
- **后端**：Express + TypeScript + better-sqlite3（端口 3000）
- **认证**：JWT + bcryptjs
- **数据库**：SQLite，启动时自动创建
- **启动工具**：concurrently 同时启动前后端

## 快速启动

```bash
# 安装所有依赖（根目录 + client + server）
npm run install:all

# 同时启动前后端
npm run dev
```

启动后访问 http://localhost:5173

## 目录结构

```
wje-141/
├── package.json              # 根目录，concurrently 启动脚本
├── README.md
├── client/                   # 前端
│   ├── index.html            # 全局样式（写在 style 标签内）
│   ├── vite.config.ts        # Vite 配置，proxy /api 到 3000
│   └── src/
│       ├── api.ts            # API 请求封装
│       ├── App.tsx           # 路由 + 登录状态管理
│       └── pages/
│           ├── Login.tsx     # 登录/注册
│           ├── Sidebar.tsx   # 侧边导航
│           ├── Dashboard.tsx # 总览统计
│           ├── MaterialList.tsx  # 物资列表
│           ├── StockIn.tsx   # 入库操作
│           ├── StockOut.tsx  # 出库操作
│           ├── StockCheck.tsx # 盘点功能
│           └── Logs.tsx      # 操作日志
└── server/                   # 后端
    ├── src/
    │   ├── index.ts          # Express 入口，启动时自动 seed
    │   ├── db.ts             # SQLite 建表
    │   ├── seed.ts           # 测试数据
    │   ├── middleware/auth.ts # JWT 鉴权
    │   └── routes/
    │       ├── auth.ts       # 登录/注册
    │       ├── materials.ts  # 物资查询
    │       ├── inventory.ts  # 入库/出库/盘点
    │       └── logs.ts       # 操作日志
    └── tsconfig.json
```

## 测试账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin  | 123456 | 管理员 |

## 功能说明

### 物资管理
- 物资列表展示所有仓库物资，显示名称、型号、库存数量、存放位置、有效期
- 支持按名称或编号搜索，按类别筛选（灭火器、水带、防毒面具、应急灯等）
- 30 天内即将过期的物资自动标红提醒

### 入库操作
- 填写物资名称、型号、数量、供应商、采购日期、有效期
- 提交后系统自动增加对应物资库存

### 出库操作
- 选择物资，填写领用数量和领用人
- 库存不足时前后端双重拦截，禁止出库
- 提交后系统自动扣减库存

### 盘点功能
- 按物资逐项核对，输入实盘数量
- 实盘数量与系统数量不一致时自动标记差异
- 盘点完成后系统库存自动更新

### 操作日志
- 记录每次出入库操作的时间、操作人、物资和数量变化
- 支持按操作类型筛选（入库/出库/盘点）
- 方便事后追溯和审计

## 注意事项

- 数据库文件保存在 `server/data.db`，首次启动自动创建并 seed 测试数据
- 前端通过 Vite proxy 访问后端，开发环境无需跨域配置
- 照片以 base64 格式存储在数据库中，express.json body 限制设为 50mb
- 如需重置数据，删除 `server/data.db` 后重启服务即可
- 所有样式写在 `client/index.html` 的 style 标签中，无 CSS 文件导入
