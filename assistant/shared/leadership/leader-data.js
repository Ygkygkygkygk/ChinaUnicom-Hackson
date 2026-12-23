globalThis.LEADER_DATA = {
  "dataset": "经营驾驶舱设计稿模拟数据",
  "synthetic": true,
  "snapshot": "2026-12-20",
  "currentMonth": "2026-12",
  "previousMonth": "2026-11",
  "grids": [
    "制造网格",
    "园区网格",
    "行业网格"
  ],
  "metrics": [
    {
      "id": "signing",
      "name": "算网签约",
      "level": "一级指标",
      "category": "金额",
      "unit": "万元",
      "target": 300,
      "actual": 180,
      "previousActual": 168,
      "grids": [
        {
          "name": "制造网格",
          "target": 120,
          "actual": 52
        },
        {
          "name": "园区网格",
          "target": 100,
          "actual": 79
        },
        {
          "name": "行业网格",
          "target": 80,
          "actual": 49
        }
      ]
    },
    {
      "id": "payment",
      "name": "算网计收",
      "level": "一级指标",
      "category": "金额",
      "unit": "万元",
      "target": 160,
      "actual": 102,
      "previousActual": 96,
      "grids": [
        {
          "name": "制造网格",
          "target": 60,
          "actual": 32
        },
        {
          "name": "园区网格",
          "target": 64,
          "actual": 48
        },
        {
          "name": "行业网格",
          "target": 36,
          "actual": 22
        }
      ]
    },
    {
      "id": "mobile",
      "name": "移网发展",
      "level": "一级指标",
      "category": "数量",
      "unit": "户",
      "target": 300,
      "actual": 189,
      "previousActual": 175,
      "grids": [
        {
          "name": "制造网格",
          "target": 100,
          "actual": 73
        },
        {
          "name": "园区网格",
          "target": 120,
          "actual": 56
        },
        {
          "name": "行业网格",
          "target": 80,
          "actual": 60
        }
      ]
    },
    {
      "id": "equivalent",
      "name": "移网等效",
      "level": "一级指标",
      "category": "数量",
      "unit": "等效户",
      "target": 220,
      "actual": 125,
      "previousActual": 118,
      "grids": [
        {
          "name": "制造网格",
          "target": 75,
          "actual": 39
        },
        {
          "name": "园区网格",
          "target": 86,
          "actual": 40
        },
        {
          "name": "行业网格",
          "target": 59,
          "actual": 46
        }
      ]
    }
  ],
  "projects": [
    {
      "id": "P01",
      "name": "嵩岳铝业 · AI 应用一期",
      "grid": "制造网格",
      "manager": "梁津玮",
      "stage": "投标应答",
      "status": "待澄清",
      "amount": 30,
      "progress": 50,
      "lastFollow": "2026-12-21",
      "nextAction": "索取采购方书面澄清",
      "risk": "验收口径尚未书面确认",
      "metricContributions": {
        "signing": 30,
        "payment": 18,
        "mobile": 0,
        "equivalent": 0
      }
    },
    {
      "id": "P04",
      "name": "华宸精工 · 产线数据采集",
      "grid": "制造网格",
      "manager": "梁津玮",
      "stage": "合同签订",
      "status": "正常",
      "amount": 14,
      "progress": 60,
      "lastFollow": "2026-12-21",
      "nextAction": "敲定盖章顺序和生效日",
      "risk": "签署时间未定",
      "metricContributions": {
        "signing": 14,
        "payment": 10,
        "mobile": 0,
        "equivalent": 0
      }
    },
    {
      "id": "P09",
      "name": "浦源装备 · 车间作业监测",
      "grid": "制造网格",
      "manager": "梁津玮",
      "stage": "方案报价",
      "status": "待支撑",
      "amount": 8,
      "progress": 35,
      "lastFollow": "2026-12-21",
      "nextAction": "与售前约定现场取样",
      "risk": "光线反射影响识别",
      "metricContributions": {
        "signing": 8,
        "payment": 4,
        "mobile": 0,
        "equivalent": 0
      }
    },
    {
      "id": "P14",
      "name": "川海机械 · 生产设备采集",
      "grid": "制造网格",
      "manager": "梁津玮",
      "stage": "计收回款",
      "status": "待回款",
      "amount": 0,
      "progress": 88,
      "lastFollow": "2026-12-21",
      "nextAction": "确认付款排期与缺失票据",
      "risk": "回款时间未确认",
      "metricContributions": {
        "signing": 0,
        "payment": 0,
        "mobile": 26,
        "equivalent": 14
      }
    },
    {
      "id": "P17",
      "name": "锦程制造 · 外勤工作手机",
      "grid": "制造网格",
      "manager": "梁津玮",
      "stage": "套餐确认",
      "status": "待客户确认",
      "amount": 0,
      "progress": 42,
      "lastFollow": "2026-12-21",
      "nextAction": "确认两组用量和集中办理时间",
      "risk": "两类岗位的实际用量不同",
      "metricContributions": {
        "signing": 0,
        "payment": 0,
        "mobile": 47,
        "equivalent": 25
      }
    },
    {
      "id": "P12",
      "name": "中岳新材 · 云安全续订",
      "grid": "制造网格",
      "manager": "梁津玮",
      "stage": "需求核实",
      "status": "暂缓",
      "amount": 0,
      "progress": 20,
      "lastFollow": "2026-12-21",
      "nextAction": "按约定日期回访预算结果",
      "risk": "客户预算会后再联系",
      "metricContributions": {
        "signing": 0,
        "payment": 0,
        "mobile": 0,
        "equivalent": 0
      }
    },
    {
      "id": "P02",
      "name": "豫丰冷链 · 三仓联网与监测",
      "grid": "园区网格",
      "manager": "陈川",
      "stage": "方案报价",
      "status": "待支撑",
      "amount": 28,
      "progress": 40,
      "lastFollow": "2026-12-21",
      "nextAction": "向网络支撑岗索取勘察结果",
      "risk": "第三仓库资源条件未核定",
      "metricContributions": {
        "signing": 28,
        "payment": 16,
        "mobile": 0,
        "equivalent": 0
      }
    },
    {
      "id": "P05",
      "name": "新港科技园 · 云上访问管理",
      "grid": "园区网格",
      "manager": "陈川",
      "stage": "使用回访",
      "status": "待回访",
      "amount": 20,
      "progress": 75,
      "lastFollow": "2026-12-22",
      "nextAction": "核对授权账户测试结果",
      "risk": "待客户验证远程访问",
      "metricContributions": {
        "signing": 20,
        "payment": 14,
        "mobile": 0,
        "equivalent": 0
      }
    },
    {
      "id": "P06",
      "name": "远川物流 · 分拨中心组网",
      "grid": "园区网格",
      "manager": "陈川",
      "stage": "需求确认",
      "status": "正常",
      "amount": 12,
      "progress": 20,
      "lastFollow": "2026-12-21",
      "nextAction": "核对业务高峰时段和流量",
      "risk": "高峰带宽尚未确认",
      "metricContributions": {
        "signing": 12,
        "payment": 8,
        "mobile": 0,
        "equivalent": 0
      }
    },
    {
      "id": "P08",
      "name": "云麓园区 · 环境监测开通",
      "grid": "园区网格",
      "manager": "陈川",
      "stage": "下单开通",
      "status": "正常",
      "amount": 9,
      "progress": 72,
      "lastFollow": "2026-12-21",
      "nextAction": "确认安装批次和开通回执",
      "risk": "尚缺部分设备安装记录",
      "metricContributions": {
        "signing": 9,
        "payment": 6,
        "mobile": 18,
        "equivalent": 12
      }
    },
    {
      "id": "P13",
      "name": "金穗物流 · 仓库视频分析",
      "grid": "园区网格",
      "manager": "陈川",
      "stage": "合同签订",
      "status": "正常",
      "amount": 10,
      "progress": 64,
      "lastFollow": "2026-12-23",
      "nextAction": "复核交付清单和工期",
      "risk": "合同附件尚未核对",
      "metricContributions": {
        "signing": 10,
        "payment": 4,
        "mobile": 0,
        "equivalent": 0
      }
    },
    {
      "id": "P18",
      "name": "星浦商厦 · 员工集中办理",
      "grid": "园区网格",
      "manager": "陈川",
      "stage": "集中办理",
      "status": "待支撑",
      "amount": 0,
      "progress": 58,
      "lastFollow": "2026-12-21",
      "nextAction": "确认补办时间和成功开通数",
      "risk": "剩余 8 人未到场",
      "metricContributions": {
        "signing": 0,
        "payment": 0,
        "mobile": 38,
        "equivalent": 28
      }
    },
    {
      "id": "P03",
      "name": "青禾职教 · 校内知识与办公协同",
      "grid": "行业网格",
      "manager": "夏宁",
      "stage": "需求确认",
      "status": "待客户确认",
      "amount": 20,
      "progress": 24,
      "lastFollow": "2026-12-21",
      "nextAction": "确认服务器清单和首批岗位",
      "risk": "内网可用资源和使用岗位不明",
      "metricContributions": {
        "signing": 20,
        "payment": 8,
        "mobile": 0,
        "equivalent": 0
      }
    },
    {
      "id": "P07",
      "name": "恒悦商贸 · 业务系统上云",
      "grid": "行业网格",
      "manager": "夏宁",
      "stage": "方案报价",
      "status": "待客户确认",
      "amount": 17,
      "progress": 40,
      "lastFollow": "2026-12-22",
      "nextAction": "请客户确认业务边界",
      "risk": "哪些数据能上云尚未确认",
      "metricContributions": {
        "signing": 17,
        "payment": 7,
        "mobile": 0,
        "equivalent": 0
      }
    },
    {
      "id": "P10",
      "name": "瑞林商管 · 云资源扩容",
      "grid": "行业网格",
      "manager": "夏宁",
      "stage": "选型报价",
      "status": "正常",
      "amount": 6,
      "progress": 46,
      "lastFollow": "2026-12-23",
      "nextAction": "提交两种计费方案供比选",
      "risk": "客户需比较月付与年付",
      "metricContributions": {
        "signing": 6,
        "payment": 4,
        "mobile": 0,
        "equivalent": 0
      }
    },
    {
      "id": "P11",
      "name": "智远学校 · 双校区组网",
      "grid": "行业网格",
      "manager": "夏宁",
      "stage": "实施验收",
      "status": "待验收",
      "amount": 6,
      "progress": 82,
      "lastFollow": "2026-12-21",
      "nextAction": "安排现场验收并补齐签认",
      "risk": "进度证明尚未签认",
      "metricContributions": {
        "signing": 6,
        "payment": 3,
        "mobile": 0,
        "equivalent": 0
      }
    },
    {
      "id": "P16",
      "name": "明越商务 · 新门店接入",
      "grid": "行业网格",
      "manager": "夏宁",
      "stage": "选型报价",
      "status": "已终止",
      "amount": 0,
      "progress": 0,
      "lastFollow": "2026-12-21",
      "nextAction": "留存终止原因，不再排期",
      "risk": "门店暂停建设",
      "metricContributions": {
        "signing": 0,
        "payment": 0,
        "mobile": 20,
        "equivalent": 15
      }
    },
    {
      "id": "P15",
      "name": "禾田产业园 · 园区环境感知",
      "grid": "行业网格",
      "manager": "夏宁",
      "stage": "使用回访",
      "status": "已完结",
      "amount": 0,
      "progress": 100,
      "lastFollow": "2026-12-20",
      "nextAction": "归档，不列入跟进",
      "risk": "无",
      "metricContributions": {
        "signing": 0,
        "payment": 0,
        "mobile": 40,
        "equivalent": 31
      }
    }
  ],
  "followUps": [
    {
      "projectId": "P02",
      "owner": "陈川",
      "priority": "紧急",
      "action": "追踪第三仓库资源核查",
      "due": "2026-12-21 17:00",
      "state": "待反馈"
    },
    {
      "projectId": "P01",
      "owner": "梁津玮",
      "priority": "紧急",
      "action": "投标前澄清帽带验收范围",
      "due": "2026-12-21 11:00",
      "state": "待执行"
    },
    {
      "projectId": "P11",
      "owner": "夏宁",
      "priority": "优先",
      "action": "核对客户签认页",
      "due": "2026-12-21 16:30",
      "state": "待复核"
    }
  ],
  "history": {
    "2026-11": {
      "snapshot": "2026-11-30",
      "metrics": {
        "signing": {
          "target": 300,
          "actual": 168,
          "grids": [
            {
              "name": "制造网格",
              "target": 120,
              "actual": 50
            },
            {
              "name": "园区网格",
              "target": 100,
              "actual": 74
            },
            {
              "name": "行业网格",
              "target": 80,
              "actual": 44
            }
          ]
        },
        "payment": {
          "target": 160,
          "actual": 96,
          "grids": [
            {
              "name": "制造网格",
              "target": 60,
              "actual": 30
            },
            {
              "name": "园区网格",
              "target": 64,
              "actual": 45
            },
            {
              "name": "行业网格",
              "target": 36,
              "actual": 21
            }
          ]
        },
        "mobile": {
          "target": 300,
          "actual": 175,
          "grids": [
            {
              "name": "制造网格",
              "target": 100,
              "actual": 68
            },
            {
              "name": "园区网格",
              "target": 120,
              "actual": 50
            },
            {
              "name": "行业网格",
              "target": 80,
              "actual": 57
            }
          ]
        },
        "equivalent": {
          "target": 220,
          "actual": 118,
          "grids": [
            {
              "name": "制造网格",
              "target": 75,
              "actual": 37
            },
            {
              "name": "园区网格",
              "target": 86,
              "actual": 38
            },
            {
              "name": "行业网格",
              "target": 59,
              "actual": 43
            }
          ]
        }
      }
    }
  }
};
