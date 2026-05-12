# SwimAgent

SwimAgent 是一个面向游泳训练团队的管理系统设计方案，用于管理教练与运动员之间的训练关系、每日训练安排、训练记录、测试成绩和长期成长档案。系统以“日历”为核心入口，让教练能够快速查看每位运动员每天练了什么、完成得如何、成绩是否进步，并为后续接入 AI 训练分析、智能排课、视频动作评估和个性化建议预留扩展空间。

## 前端原型

当前仓库已包含一个静态前端原型：

```text
index.html
src/
  styles.css
  main.js
```

使用方式：

- 直接用浏览器打开 `index.html`。
- 页面默认进入教练工作台。
- 可切换运动员、查看训练日历、编辑训练组向量、录入测试成绩和查看 AI 助手预留界面。

后端搭建方案见 [BACKEND.md](./BACKEND.md)。

## 设计目标

- 用日历化视图记录每位运动员每天的训练计划、实际完成情况和训练反馈。
- 在教练模式下统一管理运动员、训练分组、课程安排、测试成绩和训练档案。
- 每个运动员都拥有独立的运动员界面，可查看自己的训练日历、成绩趋势、目标和反馈。
- 支持记录每次测试成绩，包括项目、距离、泳姿、成绩、分段、心率、主观感受和教练评语。
- 保持高扩展性，后续可接入 AI 内容生成、训练负荷分析、视频动作识别、智能提醒和数据报表。

## 核心角色

### 教练

教练是系统的主要管理者，可以创建和管理运动员档案、训练计划、训练日历、测试记录和反馈内容。

核心能力：

- 管理运动员列表、分组、标签和训练状态。
- 为单个运动员或训练小组创建训练计划。
- 在日历中查看、编辑和复制每日训练内容。
- 打开任意运动员，进入该运动员的个人训练界面。
- 记录测试成绩、阶段目标、训练反馈和伤病状态。
- 查看运动员训练完成率、成绩趋势和阶段总结。

### 运动员

运动员主要查看自己的训练内容、提交训练反馈、查看测试成绩和阶段进步。

核心能力：

- 查看个人训练日历。
- 查看每日训练计划和教练备注。
- 填写训练完成情况、主观疲劳、心率、用时和备注。
- 查看测试成绩历史、个人最好成绩和趋势图。
- 查看阶段目标、训练重点和教练反馈。

### 管理员

管理员负责系统级配置和权限管理，适用于俱乐部、学校队、训练营等多教练场景。

核心能力：

- 管理教练账号、运动员账号和组织信息。
- 配置权限、训练项目、泳姿类型、测试模板和数据字典。
- 查看系统使用情况和团队汇总报表。

## 主要功能模块

### 1. 教练工作台

教练登录后进入工作台，优先展示当天最重要的信息。

建议内容：

- 今日训练安排。
- 今日参加训练的运动员。
- 待填写测试成绩。
- 待查看的运动员反馈。
- 近期成绩变化提醒。
- 疲劳、伤病或缺勤异常提醒。

### 2. 运动员管理

运动员管理模块用于建立完整的运动员档案。

运动员档案建议字段：

- 基础信息：姓名、性别、生日、身高、体重、联系方式。
- 训练信息：主项、主泳姿、训练组、训练年限、当前水平。
- 目标信息：短期目标、赛季目标、重点赛事。
- 健康信息：伤病记录、禁忌事项、恢复状态。
- 账号信息：登录账号、绑定家长或监护人、权限状态。

运动员列表需要支持：

- 按分组筛选。
- 按泳姿、项目、水平、年龄筛选。
- 搜索姓名。
- 查看最近训练状态。
- 快速进入运动员个人界面。

### 3. 训练日历

训练日历是系统的核心交互入口。

教练视角：

- 月视图：查看某个运动员或训练组的训练分布。
- 周视图：安排一周训练节奏。
- 日视图：查看当天训练明细。
- 支持按运动员、分组、泳姿、训练类型过滤。
- 支持复制训练、批量排课、拖拽调整日期。

运动员视角：

- 查看每日训练任务。
- 查看训练强度、距离、组数、间歇和技术重点。
- 提交完成情况和反馈。
- 查看教练点评。

每日训练记录建议包含：

- 日期。
- 训练类型：技术、耐力、速度、力量、恢复、测试、比赛。
- 泳姿：自由泳、蛙泳、仰泳、蝶泳、混合泳。
- 总距离。
- 训练内容明细：由多条可添加的训练组向量组成。
- 强度等级。
- 完成状态：未开始、进行中、已完成、部分完成、缺席。
- 运动员反馈。
- 教练点评。
- 关联测试成绩或视频记录。

#### 训练组向量设计

每次训练不建议只存一段文本，而是拆成可计算、可复制、可分析的结构化训练组。核心向量可以设计为：

```text
[组数, 距离, 项目, 包干时间]
```

示例：

```text
[8, 50m, 自由泳打腿, 1:10]
[6, 100m, 自由泳配速, 1:45]
[4, 200m, 混合泳技术, 4:00]
```

前端录入时可以做成“添加一组训练内容”的表格式编辑器：

```text
序号 | 组数 | 距离 | 项目         | 包干时间 | 强度 | 备注
1    | 8    | 50m  | 自由泳打腿   | 1:10     | 中   | 扶板
2    | 6    | 100m | 自由泳配速   | 1:45     | 高   | 目标配速
3    | 4    | 200m | 混合泳技术   | 4:00     | 中   | 注意转身
```

这种设计的好处：

- 可以自动计算单条训练距离：`组数 * 距离`。
- 可以自动计算整节课总距离。
- 可以按项目、泳姿、强度统计训练量。
- 可以复制、拖拽、排序和批量修改训练组。
- 后续 AI 可以基于结构化数据分析训练负荷，而不需要从自然语言中猜测。

建议保留一个自由文本字段 `notes`，用于记录教练的特殊说明；但训练主体应尽量结构化。

### 4. 训练计划库

训练计划库用于沉淀可复用训练内容，避免教练重复录入。

支持内容：

- 按训练目标分类：耐力、速度、技术、转身、出发、恢复。
- 按对象分类：初级、中级、高级、专项运动员。
- 按周期分类：单次训练、周计划、阶段计划。
- 支持模板复制到日历。
- 支持为不同运动员自动调整距离、强度和组数。

### 5. 测试成绩管理

测试成绩模块用于记录运动员每次测试和比赛成绩。

测试记录建议字段：

- 测试日期。
- 运动员。
- 项目：如 50m 自由泳、100m 蛙泳、200m 混合泳。
- 泳池规格：25m、50m。
- 成绩。
- 分段成绩。
- 出发反应。
- 转身表现。
- 划频、划距。
- 心率。
- RPE 主观用力程度。
- 测试环境。
- 教练评语。
- 是否为个人最好成绩。

分析能力：

- 成绩趋势图。
- 个人最好成绩。
- 阶段进步幅度。
- 同组对比。
- 与目标成绩差距。
- 测试与训练负荷关联分析。

### 6. 运动员个人界面

教练点击运动员后进入该运动员的个人界面。这个界面同时也是运动员登录后的主要界面。

建议页面结构：

- 顶部档案区：姓名、分组、主项、当前阶段目标。
- 训练日历：展示个人训练安排和完成情况。
- 今日训练：展示当天训练内容、反馈入口和教练点评。
- 成绩面板：展示最近测试成绩、个人最好成绩和趋势图。
- 训练统计：展示本周距离、训练次数、完成率和疲劳趋势。
- 目标与反馈：展示阶段目标、教练建议和注意事项。

### 7. 数据报表

报表模块用于帮助教练从整体上判断训练效果。

建议报表：

- 个人训练周报。
- 小组训练周报。
- 月度训练量统计。
- 测试成绩趋势。
- 缺勤和完成率统计。
- 强度分布统计。
- 伤病和疲劳风险统计。

## 推荐页面结构

```text
登录 / 注册
  |
  +-- 教练工作台
  |     +-- 今日安排
  |     +-- 待处理反馈
  |     +-- 异常提醒
  |
  +-- 运动员管理
  |     +-- 运动员列表
  |     +-- 运动员详情
  |     +-- 分组管理
  |
  +-- 训练日历
  |     +-- 月视图
  |     +-- 周视图
  |     +-- 日视图
  |     +-- 训练编辑器
  |
  +-- 计划库
  |     +-- 训练模板
  |     +-- 周期计划
  |
  +-- 测试成绩
  |     +-- 成绩录入
  |     +-- 成绩历史
  |     +-- 趋势分析
  |
  +-- AI 助手
        +-- 训练总结
        +-- 计划建议
        +-- 风险提醒
        +-- 视频动作分析
```

## 数据模型设计

### User

系统账号表，用于登录和权限控制。

```text
id
name
email
phone
role: admin | coach | athlete | parent
status
created_at
updated_at
```

### CoachProfile

教练档案。

```text
id
user_id
organization_id
specialties
bio
certifications
```

### AthleteProfile

运动员档案。

```text
id
user_id
organization_id
coach_id
group_id
gender
birthday
height
weight
main_stroke
main_events
training_level
season_goal
health_notes
```

### TrainingGroup

训练分组。

```text
id
organization_id
name
coach_id
description
```

### TrainingSession

某一天的训练安排，是日历中的核心数据。

```text
id
athlete_id
coach_id
group_id
date
title
type
stroke
planned_distance
intensity
summary
status
coach_notes
created_at
updated_at
```

### TrainingSet

某次训练中的一条训练组明细。它是训练安排的最小结构化单元，对应一条可添加的训练向量。

```text
id
training_session_id
sort_order
rounds
distance
distance_unit: m
item_name
stroke
interval_time
intensity
equipment
notes
created_at
updated_at
```

核心字段含义：

- `rounds`：组数，例如 `8`。
- `distance`：单组距离，例如 `50`。
- `item_name`：项目或训练内容，例如 `自由泳打腿`。
- `interval_time`：包干时间，例如 `1:10`。
- `sort_order`：训练组顺序，用于拖拽排序。
- `equipment`：器材，例如浮板、划手掌、脚蹼，可选。

示例 JSON：

```json
{
  "training_session_id": "session_001",
  "sets": [
    {
      "sort_order": 1,
      "rounds": 8,
      "distance": 50,
      "distance_unit": "m",
      "item_name": "自由泳打腿",
      "stroke": "freestyle",
      "interval_time": "1:10",
      "intensity": "medium",
      "equipment": "浮板",
      "notes": "保持身体位置"
    },
    {
      "sort_order": 2,
      "rounds": 6,
      "distance": 100,
      "distance_unit": "m",
      "item_name": "自由泳配速",
      "stroke": "freestyle",
      "interval_time": "1:45",
      "intensity": "high",
      "equipment": null,
      "notes": "目标配速稳定"
    }
  ]
}
```

### TrainingCompletion

运动员对训练的实际完成记录。

```text
id
training_session_id
athlete_id
actual_distance
completion_rate
duration
rpe
heart_rate_avg
heart_rate_max
athlete_feedback
coach_feedback
completed_at
```

### TrainingSetCompletion

运动员对每条训练组的实际完成情况。这样既能记录整节课是否完成，也能细化到哪一组没有完成。

```text
id
training_completion_id
training_set_id
completed_rounds
actual_interval_time
actual_distance
status: completed | partial | skipped
athlete_notes
coach_notes
```

### TestResult

测试或比赛成绩。

```text
id
athlete_id
coach_id
date
event_name
stroke
distance
pool_length
result_time
splits
reaction_time
turn_notes
stroke_rate
stroke_length
heart_rate
rpe
is_personal_best
coach_notes
created_at
```

### TrainingTemplate

训练模板。

```text
id
coach_id
title
type
stroke
target_level
planned_distance
intensity
summary
tags
created_at
updated_at
```

训练模板也应复用 `TrainingSet` 的结构。模板保存的是一组标准训练向量，复制到日历后生成具体的 `TrainingSession` 和 `TrainingSet`。

### AthleteGoal

运动员目标。

```text
id
athlete_id
coach_id
title
target_event
target_result
start_date
end_date
status
notes
```

### AIInsight

AI 生成内容记录，作为未来扩展模块，避免 AI 结果散落在业务表中。

```text
id
athlete_id
coach_id
source_type: training | test | video | weekly_report
source_id
insight_type: summary | suggestion | risk | technique
content
model_name
confidence
created_at
```

## 技术架构建议

### 前端

建议使用：

- Vue 3 或 React。
- TypeScript。
- FullCalendar 或同类日历组件。
- ECharts 或 Recharts 用于成绩趋势和训练统计。
- Pinia、Zustand 或 Redux 用于状态管理。

前端模块建议：

```text
src/
  app/
  pages/
    dashboard/
    athletes/
    calendar/
    test-results/
    templates/
    ai/
  components/
    calendar/
    athlete/
    training/
    charts/
  services/
  stores/
  types/
```

### 后端

建议使用：

- Node.js + NestJS / Express，或 Python + FastAPI。
- PostgreSQL 作为主数据库。
- Redis 用于缓存、提醒任务和异步队列。
- 对象存储用于保存视频、图片和附件。

后端模块建议：

```text
server/
  modules/
    auth/
    users/
    coaches/
    athletes/
    training-calendar/
    training-templates/
    test-results/
    reports/
    ai-insights/
  common/
  database/
  jobs/
```

### 权限设计

建议采用 RBAC 权限模型。

```text
admin
  - 管理组织、教练、运动员和系统配置

coach
  - 管理自己负责的运动员、训练、测试和反馈

athlete
  - 查看自己的训练和成绩
  - 提交自己的训练反馈

parent
  - 查看绑定运动员的训练摘要和成绩
```

## API 设计示例

```text
POST   /api/auth/login
GET    /api/athletes
POST   /api/athletes
GET    /api/athletes/:id
PATCH  /api/athletes/:id

GET    /api/calendar?athleteId=&start=&end=
POST   /api/training-sessions
PATCH  /api/training-sessions/:id
DELETE /api/training-sessions/:id

POST   /api/training-sessions/:id/completion
GET    /api/athletes/:id/test-results
POST   /api/test-results
PATCH  /api/test-results/:id

GET    /api/reports/athletes/:id/weekly
GET    /api/reports/groups/:id/monthly

POST   /api/ai/athletes/:id/weekly-summary
POST   /api/ai/training-plan-suggestion
POST   /api/ai/video-analysis
```

## 从数据库添加运动员方案

前端“添加运动员”表单只负责采集数据，真实系统中应通过后端接口写入数据库，而不是只保存在浏览器内存里。

推荐流程：

1. 教练在运动员管理页点击“添加运动员”。
2. 前端提交 `POST /api/athletes`。
3. 后端校验当前登录用户是否为 `coach` 或 `admin`。
4. 后端在事务中创建账号和运动员档案。
5. 返回新运动员数据，前端刷新运动员列表。

推荐请求体：

```json
{
  "name": "林子墨",
  "phone": "13800000000",
  "gender": "male",
  "birthday": "2013-06-12",
  "group_id": "group_a",
  "main_stroke": "freestyle",
  "main_events": ["100m 自由泳"],
  "training_level": "基础强化",
  "season_goal": "建立稳定训练节奏，完善技术动作。",
  "health_notes": ""
}
```

后端数据库写入建议：

```text
BEGIN;

1. 写入 users
   - name
   - phone / email
   - role = athlete
   - status = active

2. 写入 athlete_profiles
   - user_id = 上一步生成的 user.id
   - organization_id = 当前教练所属组织
   - coach_id = 当前教练 id
   - group_id
   - gender
   - birthday
   - main_stroke
   - main_events
   - training_level
   - season_goal
   - health_notes

COMMIT;
```

后端返回示例：

```json
{
  "id": "athlete_001",
  "user_id": "user_101",
  "name": "林子墨",
  "group_id": "group_a",
  "main_stroke": "freestyle",
  "main_events": ["100m 自由泳"],
  "training_level": "基础强化",
  "season_goal": "建立稳定训练节奏，完善技术动作。"
}
```

接口设计要点：

- 添加运动员必须绑定创建者教练或组织，避免数据游离。
- `users` 和 `athlete_profiles` 建议用数据库事务同时创建。
- 手机号、邮箱等登录字段需要唯一性校验。
- 如果运动员暂时不登录，也可以创建 `athlete_profiles`，等后续邀请时再补齐登录账号。
- 前端保存成功后应重新请求 `GET /api/athletes`，不要长期依赖本地缓存。

## AI 扩展方向

系统应在早期就为 AI 预留独立模块和数据边界，不把 AI 逻辑直接写死在训练、成绩或运动员模块中。

可扩展方向：

- 训练周报生成：根据训练日历、完成情况和测试成绩生成自然语言总结。
- 个性化训练建议：结合运动员目标、近期训练负荷和成绩变化推荐训练重点。
- 成绩预测：基于历史测试成绩和训练数据预测目标项目成绩。
- 疲劳和伤病风险提醒：根据训练量、RPE、缺勤、心率和反馈识别风险。
- 视频动作分析：上传训练视频后识别划水、打腿、转身、出发等技术问题。
- 智能排课：根据比赛周期、训练目标和可用时间生成周计划。
- 教练助手：辅助生成评语、阶段总结和家长沟通内容。

AI 模块建议遵循：

- AI 输出必须可追溯，记录来源数据、模型名称和生成时间。
- AI 只提供建议，关键训练决策由教练确认。
- AI 生成内容允许教练编辑后再发布给运动员。
- 对视频、健康、未成年人数据保持严格权限和隐私控制。

## MVP 版本范围

第一阶段建议优先完成最小可用闭环。

必须包含：

- 登录和角色权限。
- 教练创建和管理运动员。
- 运动员详情页。
- 训练日历。
- 每日训练创建、编辑和查看。
- 运动员提交训练完成情况。
- 测试成绩录入。
- 成绩历史和基础趋势图。

暂缓到后续：

- 视频动作分析。
- 复杂 AI 推荐。
- 家长端。
- 多组织 SaaS 化计费。
- 复杂赛事管理。

## 后续迭代路线

### V1：训练管理基础版

- 完成教练、运动员、训练日历、训练记录、测试成绩。
- 支持单教练或小团队使用。
- 提供基础数据统计。

### V2：团队协作版

- 支持多个教练、多个训练组。
- 支持批量排课、训练模板库和小组报表。
- 增加家长查看端。

### V3：AI 辅助训练版

- 增加 AI 周报、训练建议、风险提醒。
- 增加成绩预测和目标差距分析。
- 支持教练编辑 AI 内容后发布。

### V4：智能分析版

- 接入视频动作分析。
- 接入可穿戴设备数据。
- 支持长期训练负荷模型和赛季规划。

## 开发原则

- 以运动员为核心组织数据，所有训练、测试、反馈、目标都能回到运动员档案。
- 以日历为核心组织训练流程，让教练自然完成排课、记录和复盘。
- 业务模块保持清晰边界，便于后续增加 AI、视频和设备数据。
- 所有关键记录保留创建人、更新时间和来源，方便追踪。
- 移动端优先考虑运动员反馈和教练现场记录，桌面端优先考虑排课和数据分析。
