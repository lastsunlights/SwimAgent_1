# SwimAgent 后端搭建文档

这份文档根据当前前端原型整理，目标是把浏览器里的模拟数据迁移到真实后端和数据库中。第一阶段后端只需要支撑当前页面已经出现的功能：运动员管理、训练日历、结构化训练组、训练完成状态、运动员训练反馈、测试成绩。

## 推荐技术栈

MVP 阶段建议使用简单、稳定、容易扩展的组合：

```text
Node.js
Express 或 NestJS
PostgreSQL
Prisma ORM
JWT 登录鉴权
Zod / class-validator 做请求校验
```

如果想快速开发，推荐：

```text
Express + Prisma + PostgreSQL
```

如果后续确定会做多角色权限、AI 模块、任务队列、复杂报表，推荐：

```text
NestJS + Prisma + PostgreSQL
```

## 当前前端需要的后端能力

当前前端页面对应的数据能力如下：

```text
工作台
  - 查询今日训练
  - 查询本周训练量
  - 查询待反馈数量

运动员管理
  - 查询运动员列表
  - 添加运动员
  - 查看运动员详情

训练日历
  - 按年月查询训练计划
  - 按运动员筛选训练计划
  - 添加训练计划
  - 删除训练计划
  - 标记训练已完成
  - 保存运动员训练反馈

测试成绩
  - 查询某个运动员的测试成绩
  - 新增测试成绩
```

## 推荐目录结构

```text
server/
  package.json
  .env
  prisma/
    schema.prisma
    migrations/
    seed.ts
  src/
    app.ts
    server.ts
    config/
      env.ts
    middleware/
      auth.ts
      error-handler.ts
    modules/
      auth/
        auth.routes.ts
        auth.service.ts
      athletes/
        athletes.routes.ts
        athletes.service.ts
        athletes.validators.ts
      training/
        training.routes.ts
        training.service.ts
        training.validators.ts
      test-results/
        test-results.routes.ts
        test-results.service.ts
        test-results.validators.ts
      dashboard/
        dashboard.routes.ts
        dashboard.service.ts
    lib/
      prisma.ts
      response.ts
```

## 数据库设计

### users

用于登录和统一身份管理。

```sql
create table users (
  id uuid primary key default gen_random_uuid(),
  name varchar(80) not null,
  phone varchar(30) unique,
  email varchar(120) unique,
  password_hash text,
  role varchar(20) not null check (role in ('admin', 'coach', 'athlete', 'parent')),
  status varchar(20) not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### organizations

用于后续支持俱乐部、学校队、训练营。

```sql
create table organizations (
  id uuid primary key default gen_random_uuid(),
  name varchar(120) not null,
  created_at timestamptz not null default now()
);
```

### coach_profiles

```sql
create table coach_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  organization_id uuid references organizations(id),
  bio text,
  specialties text[],
  created_at timestamptz not null default now()
);
```

### training_groups

```sql
create table training_groups (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id),
  coach_id uuid references coach_profiles(id),
  name varchar(80) not null,
  description text,
  created_at timestamptz not null default now()
);
```

### athlete_profiles

对应前端运动员管理列表和详情。

```sql
create table athlete_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  organization_id uuid references organizations(id),
  coach_id uuid references coach_profiles(id),
  group_id uuid references training_groups(id),
  name varchar(80) not null,
  gender varchar(20),
  birthday date,
  age int,
  main_stroke varchar(40),
  main_event varchar(80),
  training_level varchar(80),
  season_goal text,
  health_notes text,
  fatigue varchar(40) default '未评估',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### training_sessions

对应日历上的一条训练计划。

```sql
create table training_sessions (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references athlete_profiles(id) on delete cascade,
  coach_id uuid references coach_profiles(id),
  group_id uuid references training_groups(id),
  date date not null,
  title varchar(120) not null,
  type varchar(40) not null,
  intensity varchar(40),
  status varchar(40) not null default '已安排',
  completion text default '未开始',
  athlete_feedback text,
  coach_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_training_sessions_date on training_sessions(date);
create index idx_training_sessions_athlete_date on training_sessions(athlete_id, date);
```

### training_sets

对应结构化训练向量 `[组数, 距离, 项目, 包干时间]`。

```sql
create table training_sets (
  id uuid primary key default gen_random_uuid(),
  training_session_id uuid not null references training_sessions(id) on delete cascade,
  sort_order int not null default 1,
  rounds int not null,
  distance int not null,
  distance_unit varchar(10) not null default 'm',
  item_name varchar(120) not null,
  stroke varchar(40),
  interval_time varchar(20),
  intensity varchar(40),
  equipment varchar(80),
  notes text,
  created_at timestamptz not null default now()
);
```

### test_results

对应测试成绩页面。

```sql
create table test_results (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references athlete_profiles(id) on delete cascade,
  coach_id uuid references coach_profiles(id),
  date date not null,
  event_name varchar(120) not null,
  stroke varchar(40),
  distance int,
  pool_length varchar(20),
  result_time varchar(40) not null,
  result_seconds numeric(8, 2),
  splits jsonb,
  heart_rate int,
  rpe int,
  is_personal_best boolean default false,
  coach_notes text,
  created_at timestamptz not null default now()
);
```

## API 设计

### 统一响应格式

```json
{
  "data": {},
  "message": "ok"
}
```

错误响应：

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "训练日期不能为空"
  }
}
```

## 认证与权限

### POST /api/auth/login

登录成功后返回 token。

```json
{
  "phone": "13800000000",
  "password": "123456"
}
```

返回：

```json
{
  "data": {
    "token": "jwt-token",
    "user": {
      "id": "user_id",
      "name": "王教练",
      "role": "coach"
    }
  }
}
```

权限规则：

```text
admin
  - 可管理组织内所有教练和运动员

coach
  - 可管理自己负责的运动员
  - 可创建、删除、完成训练计划
  - 可录入测试成绩

athlete
  - 可查看自己的训练和成绩
  - 可提交自己的训练反馈
```

## 运动员接口

### GET /api/athletes

用于运动员列表和顶部下拉筛选。

查询参数：

```text
keyword 可选
groupId 可选
```

返回：

```json
{
  "data": [
    {
      "id": "athlete_001",
      "name": "陈雨桐",
      "group": "A 组",
      "mainStroke": "自由泳",
      "mainEvent": "100m 自由泳",
      "level": "专项提高",
      "age": 14,
      "goal": "100m 自由泳进入 1:04",
      "weeklyDistance": 14800,
      "completion": 92,
      "fatigue": "中"
    }
  ]
}
```

### POST /api/athletes

用于“添加运动员”。

```json
{
  "name": "林子墨",
  "age": 12,
  "groupName": "B 组",
  "mainStroke": "自由泳",
  "mainEvent": "100m 自由泳",
  "level": "基础强化",
  "goal": "建立稳定训练节奏，完善技术动作。"
}
```

后端处理建议：

```text
1. 校验当前用户是 coach/admin
2. 查找或创建 training_groups
3. 创建 users，可先不设置 password_hash
4. 创建 athlete_profiles
5. 返回新运动员
```

### GET /api/athletes/:id

用于运动员详情页。

返回内容应包含：

```text
运动员基础信息
本周训练量
训练完成率
疲劳状态
阶段目标
最近训练计划
最近测试成绩
```

## 训练日历接口

### GET /api/training-sessions

用于训练日历。

查询参数：

```text
year=2026
month=5
athleteId=all 或 athlete_id
```

返回：

```json
{
  "data": [
    {
      "id": "session_001",
      "athleteId": "athlete_001",
      "athleteName": "陈雨桐",
      "date": "2026-05-10",
      "title": "自由泳配速训练",
      "type": "耐力",
      "intensity": "中高",
      "status": "已安排",
      "completion": "完成 15/18 组，RPE 7，平均心率 148",
      "athleteFeedback": "后两组有点吃力。",
      "coachNotes": "最后两组保持划频稳定。",
      "sets": [
        {
          "id": "set_001",
          "sortOrder": 1,
          "rounds": 8,
          "distance": 50,
          "itemName": "自由泳打腿",
          "intervalTime": "1:10",
          "intensity": "中"
        }
      ]
    }
  ]
}
```

### POST /api/training-sessions

用于右侧“新增训练安排”。

```json
{
  "athleteId": "athlete_001",
  "date": "2026-05-10",
  "title": "自由泳配速训练",
  "type": "耐力",
  "intensity": "中",
  "coachNotes": "注意记录心率。",
  "sets": [
    {
      "sortOrder": 1,
      "rounds": 8,
      "distance": 50,
      "itemName": "自由泳打腿",
      "intervalTime": "1:10",
      "intensity": "中"
    },
    {
      "sortOrder": 2,
      "rounds": 6,
      "distance": 100,
      "itemName": "自由泳配速",
      "intervalTime": "1:45",
      "intensity": "高"
    }
  ]
}
```

后端必须用事务：

```text
1. 创建 training_sessions
2. 批量创建 training_sets
3. 返回完整 session + sets
```

### DELETE /api/training-sessions/:id

用于日历上的红色叉删除计划。

处理规则：

```text
coach/admin 可删除
athlete 不可删除
删除 training_sessions 时，training_sets 通过 on delete cascade 自动删除
```

### PATCH /api/training-sessions/:id/complete

用于“标记已完成”。

```json
{
  "completion": "已完成训练"
}
```

后端更新：

```text
status = '已完成'
completion = 请求里的 completion 或默认 '已完成训练'
updated_at = now()
```

### PATCH /api/training-sessions/:id/feedback

用于保存“运动员训练反馈”。

```json
{
  "athleteFeedback": "后两组比较累，转身后第一下划水不够连贯。"
}
```

权限建议：

```text
coach 可代填或修改
athlete 只能修改自己的反馈
```

## 测试成绩接口

### GET /api/athletes/:id/test-results

用于测试成绩历史。

返回：

```json
{
  "data": [
    {
      "id": "result_001",
      "date": "2026-05-03",
      "event": "100m 自由泳",
      "time": "01:05.38",
      "pool": "50m",
      "notes": "后程较上一轮稳定。",
      "score": 65.38
    }
  ]
}
```

### POST /api/test-results

用于新增测试成绩。

```json
{
  "athleteId": "athlete_001",
  "date": "2026-05-10",
  "event": "100m 自由泳",
  "time": "01:05.38",
  "pool": "50m",
  "notes": "前 50m 节奏稳定，后程打腿略弱。"
}
```

后端建议额外保存 `result_seconds`，方便后续做趋势图和个人最好成绩。

## 工作台接口

### GET /api/dashboard/coach

用于工作台顶部统计和今日训练。

查询参数：

```text
date=2026-05-11
```

返回：

```json
{
  "data": {
    "todaySessionCount": 3,
    "weeklyDistance": 14800,
    "completionRate": 88,
    "pendingFeedbackCount": 3,
    "todaySessions": [
      {
        "id": "session_001",
        "athleteName": "陈雨桐",
        "title": "自由泳配速训练",
        "type": "耐力",
        "distance": 1600,
        "status": "已安排",
        "sets": [
          {
            "rounds": 8,
            "distance": 50,
            "itemName": "自由泳打腿",
            "intervalTime": "1:10"
          }
        ]
      }
    ]
  }
}
```

## 前端接入改造步骤

当前 `src/main.js` 里是本地数组：

```text
athletes
sessions
testResults
```

接后端时建议按以下顺序改：

1. 新建 `src/api.js`，封装 `fetch`。
2. 页面初始化时请求：

```text
GET /api/athletes
GET /api/training-sessions?year=&month=&athleteId=
GET /api/dashboard/coach?date=
```

3. 添加运动员时，把 `saveAthlete` 改为：

```text
POST /api/athletes
成功后重新 GET /api/athletes
```

4. 添加训练时，把 `saveSession` 改为：

```text
POST /api/training-sessions
成功后重新 GET /api/training-sessions
```

5. 删除训练计划时，把本地 `filter` 改为：

```text
DELETE /api/training-sessions/:id
```

6. 标记完成时调用：

```text
PATCH /api/training-sessions/:id/complete
```

7. 保存训练反馈时调用：

```text
PATCH /api/training-sessions/:id/feedback
```

8. 新增测试成绩时调用：

```text
POST /api/test-results
```

## Prisma Schema 草案

如果使用 Prisma，可以先按下面的模型起步。

```prisma
model AthleteProfile {
  id            String            @id @default(uuid())
  name          String
  age           Int?
  mainStroke    String?
  mainEvent     String?
  trainingLevel String?
  seasonGoal    String?
  fatigue       String?           @default("未评估")
  sessions      TrainingSession[]
  testResults   TestResult[]
  createdAt     DateTime          @default(now())
  updatedAt     DateTime          @updatedAt
}

model TrainingSession {
  id              String        @id @default(uuid())
  athleteId       String
  athlete         AthleteProfile @relation(fields: [athleteId], references: [id], onDelete: Cascade)
  date            DateTime
  title           String
  type            String
  intensity       String?
  status          String        @default("已安排")
  completion      String?       @default("未开始")
  athleteFeedback String?
  coachNotes      String?
  sets            TrainingSet[]
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  @@index([athleteId, date])
  @@index([date])
}

model TrainingSet {
  id                String          @id @default(uuid())
  trainingSessionId String
  trainingSession   TrainingSession @relation(fields: [trainingSessionId], references: [id], onDelete: Cascade)
  sortOrder         Int             @default(1)
  rounds            Int
  distance          Int
  distanceUnit      String          @default("m")
  itemName          String
  stroke            String?
  intervalTime      String?
  intensity         String?
  equipment         String?
  notes             String?
  createdAt         DateTime        @default(now())
}

model TestResult {
  id            String         @id @default(uuid())
  athleteId     String
  athlete       AthleteProfile @relation(fields: [athleteId], references: [id], onDelete: Cascade)
  date          DateTime
  eventName     String
  poolLength    String?
  resultTime    String
  resultSeconds Decimal?
  coachNotes    String?
  createdAt     DateTime       @default(now())

  @@index([athleteId, date])
}
```

后续做正式多角色版本时，再补 `User`、`CoachProfile`、`Organization`、`TrainingGroup` 等模型。

## 开发里程碑

### Milestone 1：基础数据 API

- 搭建 Express/NestJS 项目
- 接入 PostgreSQL
- 配置 Prisma
- 完成运动员 CRUD
- 完成训练日历查询

### Milestone 2：训练计划闭环

- 新增训练计划
- 保存训练组向量
- 删除训练计划
- 标记训练已完成
- 保存运动员训练反馈

### Milestone 3：测试成绩

- 新增测试成绩
- 查询测试历史
- 计算成绩秒数
- 为趋势图准备数据

### Milestone 4：权限和登录

- 教练登录
- JWT 鉴权
- coach 只能管理自己的运动员
- athlete 只能查看自己的数据

### Milestone 5：AI 扩展预留

- 增加 `ai_insights` 表
- 增加训练周报生成接口
- 增加训练负荷摘要接口

