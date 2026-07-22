# 订单管理系统 PRD（产品需求文档）

## 1. 项目概述
构建一个完整的订单管理平台，支持用户登录、发布订单、接收订单、确认订单完成等核心业务流程。系统分为前端用户界面和后端数据服务两部分

## 2. 核心功能模块

### 2.1 用户认证模块
- **登录功能**：用户名/密码登录
- **会话管理**：JWT令牌认证，自动续期
- **权限控制**：区分普通用户和管理员角色

### 2.2 订单管理模块
- **发布订单**：用户创建新订单
- **查看订单**：用户查看自己发布的订单和接收到的订单
- **接收订单**：用户接受他人发布的订单
- **确认完成**：订单执行者确认订单已完成
- **订单状态流转**：待发布 → 已发布 → 已接收 → 已完成

### 2.3 界面模块
- **登录界面**：简洁的登录表单
- **订单列表界面**：显示所有订单，支持筛选和排序
- **发布订单界面**：表单填写订单详情
- **订单详情界面**：查看订单详细信息和操作按钮

## 3. 详细功能需求

### 3.1 用户认证
| 功能 | 描述 | 优先级 |
|------|------|--------|
| 用户登录 | 输入用户名密码进行身份验证 | 高 |
| 登录状态保持 | 通过JWT令牌维持用户登录状态 | 高 |
| 登出功能 | 清除本地存储的认证信息 | 中 |

### 3.2 订单发布
| 功能 | 述 | 优先级 |
|------|------|--------|
| 创建订单表单 | 包含标题、描述、预算、截止时间等字段 | 高 |
| 表单验证 | 必填字段校验，输入格式验证 | 高 |
| 提交订单 | 将订单数据发送到后端保存 | 高 |

### 3.3 订单查看与管理
| 功能 | 述 | 优先级 |
|------|------|--------|
| 订单列表展示 | 分页显示订单，按状态分类 | 高 |
| 订单搜索 | 按标题关键词搜索订单 | 中 |
| 订单筛选 | 按状态（待处理/已接收/已完成）筛选 | 中 |
| 订单详情查看 | 查看订单完整信息 | 高 |

### 3.4 订单接收与确认
| 功能 | 述 | 优先级 |
|------|------|--------|
| 接收订单按钮 | 在订单列表中点击"接收"按钮 | 高 |
| 接收确认弹窗 | 确认接收订单的操作 | 中 |
| 确认完成按钮 | 执行者确认订单已完成 | 高 |
| 完成确认弹窗 | 确认订单完成的操作 | 中 |

## 4. 系统架构设计

### 4.1 技术栈
- **前端**：Vue 3 + TypeScript + Element Plus
- **后端**：Node.js + Express + MySQL
- **数据库**：MySQL 8.0+
- **认证**：JWT + bcrypt加密
- **部署**：Docker容器化部署

### 4.2 API接口规范

#### 用户相关
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息
- `POST /api/auth/logout` - 用户登出

#### 订单相关
- `GET /api/orders` - 获取订单列表（支持查询参数）
- `POST /api/orders` - 创建新订单
- `GET /api/orders/:id` - 获取单个订单详情
- `PUT /api/orders/:id/receive` - 接收订单
- `PUT /api/orders/:id/complete` - 确认订单完成
- `DELETE /api/orders/:id` - 删除订单（仅创建者）

## 5. 数据库表结构

### users表
```sql
CREATE TABLE `users` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` VARCHAR(50) NOT NULL COMMENT '用户名，唯一',
  `password` VARCHAR(255) NOT NULL COMMENT '密码（bcrypt加密）',
  `role` ENUM('user', 'admin') DEFAULT 'user' COMMENT '角色',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

### orders表
```sql
CREATE TABLE `orders` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '订单ID',
  `title` VARCHAR(200) NOT NULL COMMENT '订单标题',
  `description` TEXT COMMENT '订单描述',
  `budget` DECIMAL(10,2) NOT NULL COMMENT '预算金额',
  `deadline` DATETIME NOT NULL COMMENT '截止时间',
  `status` ENUM('pending', 'received', 'completed') DEFAULT 'pending' COMMENT '订单状态',
  `creator_id` INT NOT NULL COMMENT '创建者ID',
  `receiver_id` INT DEFAULT NULL COMMENT '接收者ID',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_creator` (`creator_id`),
  KEY `idx_receiver` (`receiver_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_orders_creator` FOREIGN KEY (`creator_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_orders_receiver` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';
```

## 6. 界面原型设计

### 6.1 页面结构
1. **登录页** (`/login`)
   - 用户名输入框
   - 密码输入框
   - 登录按钮
   - 注册链接（可选）

2. **主界面** (`/dashboard`)
   - 顶部导航栏（包含用户头像、登出按钮）
   - 左侧菜单栏：
     - 订单列表
     - 发布订单
     - 个人中心
   - 主内容区域

3. **订单列表页**
   - 状态标签页：全部 | 待处理 | 已接收 | 已完成
   - 订单卡片列表
   - 操作按钮：查看详情、接收、确认完成

4. **发布订单页**
   - 表单字段：
     - 标题（必填）
     - 描述（多行文本）
     - 预算（数字）
     - 截止时间（日期选择器）
   - 提交按钮

5. **订单详情页**
   - 订单基本信息
   - 操作区域（根据状态显示不同按钮）
   - 历史记录（可选）

## 7. 开发计划

### 第一阶段（基础框架）
- [ ] 创建项目结构
- [ ] 实现用户认证系统
- [ ] 设计数据库模型
- [ ] 实现基础API接口

### 第二阶段（核心功能）
- [ ] 订单发布功能
- [ ] 订单列表展示
- [ ] 订单接收功能
- [ ] 订单确认完成

### 第三阶段（优化完善）
- [ ] 界面美化和用户体验优化
- [ ] 添加搜索和筛选功能
- [ ] 单元测试和集成测试
- [ ] 部署文档编写

## 8. 验收标准

1. **功能验收**：
   - 用户能够成功登录和登出
   - 用户能够发布新订单
   - 用户能够查看自己的订单列表
   - 用户能够接收他人发布的订单
   - 订单执行者能够确认订单完成
   - 订单状态能够正确流转

2. **技术验收**：
   - 所有API接口文档完整
   - 数据库设计合理，无冗余
   - 代码符合编码规范
   - 单元测试覆盖率 > 80%

3. **用户体验验收**：
   - 界面简洁易用
   - 操作流程顺畅
   - 错误提示清晰友好
   - 响应及时无卡顿