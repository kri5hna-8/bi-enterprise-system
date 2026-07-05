# Phase 2 Report: Identify KPIs

**Project:** Enterprise Reporting & Business Intelligence System  
**MCA Program**  
**Phase:** 2 - Identify KPIs  
**Date:** July 5, 2025  
**Status:** ✅ COMPLETE

---

## 1. Introduction

### 1.1 Purpose
This report documents the Key Performance Indicators (KPIs) identified for the Enterprise BI System. KPIs are critical metrics that enable organizations to track progress toward strategic goals and make data-driven decisions.

### 1.2 Scope
- Define strategic KPIs aligned with business objectives
- Categorize KPIs by department and function
- Establish measurement methodologies
- Set targets and thresholds
- Design KPI hierarchy

### 1.3 Duration
**Start Date:** June 16, 2025  
**End Date:** June 30, 2025  
**Duration:** 2 weeks

---

## 2. KPI Framework Overview

### 2.1 KPI Definition
A Key Performance Indicator (KPI) is a measurable value that demonstrates how effectively an organization is achieving key business objectives.

### 2.2 KPI Selection Criteria

| Criterion | Description | Weight |
|-----------|-------------|--------|
| Strategic Alignment | Directly linked to business goals | 25% |
| Measurability | Quantifiable with available data | 20% |
| Actionability | Can drive decisions and actions | 20% |
| Timeliness | Available at required frequency | 15% |
| Comparability | Can be compared across periods | 10% |
| Relevance | Meaningful to stakeholders | 10% |

### 2.3 KPI Categories

```
┌─────────────────────────────────────────────────────────────────┐
│                    KPI Categories                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    │
│   │  Financial   │    │   Sales      │    │  Customer    │    │
│   │  KPIs        │    │  KPIs        │    │  KPIs        │    │
│   │              │    │              │    │              │    │
│   │  • Revenue   │    │  • Orders    │    │  • NPS       │    │
│   │  • Profit    │    │  • AOV       │    │  • Churn     │    │
│   │  • Margin    │    │  • CAC       │    │  • CSAT      │    │
│   └──────────────┘    └──────────────┘    └──────────────┘    │
│                                                                 │
│   ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    │
│   │ Operational  │    │    HR        │    │  Marketing   │    │
│   │  KPIs        │    │  KPIs        │    │  KPIs        │    │
│   │              │    │              │    │              │    │
│   │  • OTIF      │    │  • Turnover  │    │  • ROI       │    │
│   │  • Efficiency│    │  • Satisfaction│  │  • Leads     │    │
│   │  • Quality   │    │  • Training   │    │  • Traffic   │    │
│   └──────────────┘    └──────────────┘    └──────────────┘    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Financial KPIs

### 3.1 Revenue Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| FIN-001 | Monthly Revenue | SUM(Sales.amount) | $1,000,000 | Currency | Monthly |
| FIN-002 | Quarterly Revenue | SUM(Sales.amount) | $3,000,000 | Currency | Quarterly |
| FIN-003 | Yearly Revenue | SUM(Sales.amount) | $12,000,000 | Currency | Yearly |
| FIN-004 | Revenue Growth Rate | (Current - Previous) / Previous × 100 | 10% | Percentage | Monthly |
| FIN-005 | Average Revenue Per User (ARPU) | Revenue / Total Users | $150 | Currency | Monthly |

### 3.2 Profit Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| FIN-010 | Gross Profit | Revenue - COGS | $350,000 | Currency | Monthly |
| FIN-011 | Gross Margin | (Gross Profit / Revenue) × 100 | 35% | Percentage | Monthly |
| FIN-012 | Operating Profit | Revenue - Operating Costs | $200,000 | Currency | Monthly |
| FIN-013 | Operating Margin | (Operating Profit / Revenue) × 100 | 20% | Percentage | Monthly |
| FIN-014 | Net Profit | Revenue - All Costs | $100,000 | Currency | Monthly |
| FIN-015 | Net Margin | (Net Profit / Revenue) × 100 | 10% | Percentage | Monthly |

### 3.3 Cost Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| FIN-020 | Total Operating Costs | SUM(All Expenses) | $800,000 | Currency | Monthly |
| FIN-021 | Cost of Goods Sold | Direct Materials + Labor | $650,000 | Currency | Monthly |
| FIN-022 | Operating Expenses Ratio | OpEx / Revenue × 100 | 60% | Percentage | Monthly |
| FIN-023 | Cost per Acquisition | Total Marketing / New Customers | $100 | Currency | Monthly |

### 3.4 Financial Health Ratios

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| FIN-030 | Current Ratio | Current Assets / Current Liabilities | 2.0 | Ratio | Quarterly |
| FIN-031 | Debt to Equity | Total Debt / Total Equity | 0.5 | Ratio | Quarterly |
| FIN-032 | Quick Ratio | (Current Assets - Inventory) / Current Liab | 1.5 | Ratio | Quarterly |
| FIN-033 | Return on Equity (ROE) | Net Income / Shareholder Equity × 100 | 15% | Percentage | Quarterly |

---

## 4. Sales KPIs

### 4.1 Sales Volume Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| SAL-001 | Total Orders | COUNT(DISTINCT Orders) | 5,000 | Number | Monthly |
| SAL-002 | Average Order Value | Revenue / Total Orders | $250 | Currency | Monthly |
| SAL-003 | Items per Order | Total Items / Total Orders | 3.5 | Number | Monthly |
| SAL-004 | Sales per Day | Revenue / Days in Period | $33,333 | Currency | Daily |

### 4.2 Sales Performance Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| SAL-010 | Sales Target Achievement | Actual / Target × 100 | 100% | Percentage | Monthly |
| SAL-011 | Sales Conversion Rate | Leads Converted / Total Leads × 100 | 5% | Percentage | Monthly |
| SAL-012 | Quote to Close Rate | Won Quotes / Total Quotes × 100 | 25% | Percentage | Monthly |
| SAL-013 | Average Sales Cycle | AVG(Days from Lead to Close) | 30 | Days | Monthly |

### 4.3 Sales Team Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| SAL-020 | Revenue per Sales Rep | Team Revenue / Number of Reps | $150,000 | Currency | Monthly |
| SAL-021 | Sales Rep Quota Attainment | Actual / Quota × 100 | 80% | Percentage | Monthly |
| SAL-022 | New Logo Acquisition | COUNT(New Customers) | 100 | Number | Monthly |
| SAL-023 | Upsell/Cross-sell Revenue | Upsell + Cross-sell Revenue | $50,000 | Currency | Monthly |

### 4.4 Regional Sales Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| SAL-030 | North America Revenue | Revenue from NA Region | $500,000 | Currency | Monthly |
| SAL-031 | Europe Revenue | Revenue from EU Region | $300,000 | Currency | Monthly |
| SAL-032 | APAC Revenue | Revenue from APAC Region | $200,000 | Currency | Monthly |
| SAL-033 | Regional Growth Rate | (Regional Revenue Growth) × 100 | 12% | Percentage | Monthly |

---

## 5. Customer KPIs

### 5.1 Customer Acquisition

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| CUS-001 | New Customers | COUNT(New Customers) | 500 | Number | Monthly |
| CUS-002 | Customer Acquisition Cost | Total Marketing Spend / New Customers | $100 | Currency | Monthly |
| CUS-003 | Marketing Qualified Leads (MQL) | COUNT(MQLs Generated) | 1,000 | Number | Monthly |
| CUS-004 | Sales Qualified Leads (SQL) | COUNT(SQLs Generated) | 300 | Number | Monthly |
| CUS-005 | Lead to Customer Rate | Leads Converted / Total Leads × 100 | 3% | Percentage | Monthly |

### 5.2 Customer Retention

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| CUS-010 | Customer Churn Rate | (Lost Customers / Total Customers) × 100 | 5% | Percentage | Monthly |
| CUS-011 | Customer Retention Rate | ((Total - Lost) / Total) × 100 | 95% | Percentage | Monthly |
| CUS-012 | Customer Lifetime Value | AVG(Revenue per Customer × Lifespan) | $1,500 | Currency | Quarterly |
| CUS-013 | Repeat Purchase Rate | Repeat Customers / Total Customers × 100 | 30% | Percentage | Monthly |

### 5.3 Customer Satisfaction

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| CUS-020 | Net Promoter Score (NPS) | Promoters - Detractors | 50 | Score | Quarterly |
| CUS-021 | Customer Satisfaction Score (CSAT) | AVG(Satisfaction Rating) | 90% | Percentage | Monthly |
| CUS-022 | Customer Effort Score | AVG(Effort Rating) | 2.0 | Score (1-5) | Monthly |
| CUS-023 | First Response Time | AVG(Time to First Response) | 1 | Hours | Daily |

### 5.4 Support Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| CUS-030 | Ticket Volume | COUNT(Support Tickets) | 1,000 | Number | Monthly |
| CUS-031 | First Contact Resolution | Tickets Resolved First Contact / Total × 100 | 75% | Percentage | Monthly |
| CUS-032 | Average Resolution Time | AVG(Resolution Time) | 4 | Hours | Daily |
| CUS-033 | Support Ticket Backlog | OPEN Tickets Older Than 24h | 50 | Number | Daily |

---

## 6. Operational KPIs

### 6.1 Production Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| OPS-001 | Production Volume | Total Units Produced | 10,000 | Number | Daily |
| OPS-002 | Production Efficiency | Actual Output / Standard Output × 100 | 95% | Percentage | Daily |
| OPS-003 | Overall Equipment Effectiveness | Availability × Performance × Quality | 85% | Percentage | Daily |
| OPS-004 | Capacity Utilization | Actual Output / Max Capacity × 100 | 80% | Percentage | Weekly |

### 6.2 Quality Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| OPS-010 | Defect Rate | Defective Units / Total Units × 100 | 2% | Percentage | Daily |
| OPS-011 | First Pass Yield | Good Units / Total Units × 100 | 98% | Percentage | Daily |
| OPS-012 | Rework Rate | Reworked Units / Total Units × 100 | 3% | Percentage | Daily |
| OPS-013 | Quality Index | Weighted Quality Score | 95 | Score | Weekly |

### 6.3 Delivery Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| OPS-020 | On-Time Delivery (OTD) | On-Time Deliveries / Total × 100 | 98% | Percentage | Daily |
| OPS-021 | Order Fulfillment Rate | Orders Fulfilled / Orders Received × 100 | 99% | Percentage | Daily |
| OPS-022 | Average Delivery Time | AVG(Days from Order to Delivery) | 2 | Days | Daily |
| OPS-023 | Perfect Order Rate | OT, Complete, No Damage × 100 | 95% | Percentage | Weekly |

### 6.4 Inventory Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| OPS-030 | Inventory Turnover | COGS / Average Inventory | 12 | Turns/Year | Monthly |
| OPS-031 | Days Sales of Inventory | 365 / Inventory Turnover | 30 | Days | Monthly |
| OPS-032 | Stock-Out Rate | Stock-Out Events / Total Orders × 100 | 2% | Percentage | Weekly |
| OPS-033 | Inventory Accuracy | Physical Count / System Count × 100 | 99% | Percentage | Monthly |

---

## 7. Marketing KPIs

### 7.1 Digital Marketing

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| MKT-001 | Website Traffic | Unique Visitors | 100,000 | Number | Monthly |
| MKT-002 | Bounce Rate | Single Page Sessions / Total Sessions × 100 | 40% | Percentage | Monthly |
| MKT-003 | Pages per Session | Total Pages / Total Sessions | 3.5 | Number | Monthly |
| MKT-004 | Average Session Duration | Total Duration / Total Sessions | 180 | Seconds | Monthly |

### 7.2 Lead Generation

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| MKT-010 | Marketing Qualified Leads | COUNT(MQLs) | 500 | Number | Monthly |
| MKT-011 | Lead Conversion Rate | MQL to SQL × 100 | 30% | Percentage | Monthly |
| MKT-012 | Cost per Lead | Marketing Spend / Total Leads | $50 | Currency | Monthly |
| MKT-013 | Campaign ROI | (Revenue - Spend) / Spend × 100 | 400% | Percentage | Campaign |

### 7.3 Social Media

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| MKT-020 | Social Followers | Total Followers Across Platforms | 50,000 | Number | Monthly |
| MKT-021 | Engagement Rate | Interactions / Followers × 100 | 5% | Percentage | Monthly |
| MKT-022 | Social Sentiment | Positive - Negative Mentions | +500 | Score | Monthly |
| MKT-023 | Share of Voice | Brand Mentions / Total Category Mentions | 15% | Percentage | Monthly |

### 7.4 Email Marketing

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| MKT-030 | Email Open Rate | Opens / Delivered × 100 | 25% | Percentage | Campaign |
| MKT-031 | Email Click Rate | Clicks / Opens × 100 | 5% | Percentage | Campaign |
| MKT-032 | Email Conversion Rate | Conversions / Clicks × 100 | 10% | Percentage | Campaign |
| MKT-033 | Unsubscribe Rate | Unsubscribes / Delivered × 100 | 0.5% | Percentage | Campaign |

---

## 8. Human Resources KPIs

### 8.1 Workforce Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| HR-001 | Total Headcount | COUNT(Active Employees) | 500 | Number | Monthly |
| HR-002 | Full-Time Equivalents | Total Hours / 40 | 500 | Number | Monthly |
| HR-003 | Workforce Diversity | Underrepresented Groups / Total × 100 | 40% | Percentage | Quarterly |
| HR-004 | Remote Work Ratio | Remote Employees / Total × 100 | 30% | Percentage | Monthly |

### 8.2 Recruitment Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| HR-010 | Time to Hire | AVG(Days from Job Post to Offer) | 30 | Days | Monthly |
| HR-011 | Cost per Hire | Total Recruiting Cost / Hires | $5,000 | Currency | Quarterly |
| HR-012 | Offer Acceptance Rate | Accepted Offers / Total Offers × 100 | 85% | Percentage | Monthly |
| HR-013 | Quality of Hire | Performance Rating of New Hires | 4.0 | Score (1-5) | Quarterly |

### 8.3 Retention Metrics

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| HR-020 | Employee Turnover Rate | (Departures / Avg Headcount) × 100 | 10% | Percentage | Monthly |
| HR-021 | Voluntary Turnover | Voluntary Departures / Total × 100 | 8% | Percentage | Monthly |
| HR-022 | Tenure Distribution | AVG(Years with Company) | 3 | Years | Quarterly |
| HR-023 | Internal Fill Rate | Internal Hires / Total Hires × 100 | 30% | Percentage | Quarterly |

### 8.4 Employee Satisfaction

| KPI Code | KPI Name | Formula | Target | Format | Frequency |
|----------|----------|---------|--------|--------|-----------|
| HR-030 | Employee Satisfaction Index | AVG(Satisfaction Score) | 4.2 | Score (1-5) | Quarterly |
| HR-031 | eNPS (Employee NPS) | Promoters - Detractors | +40 | Score | Quarterly |
| HR-032 | Training Hours per Employee | Total Training Hours / Headcount | 40 | Hours/Year | Quarterly |
| HR-033 | Internal Mobility Rate | Promotions / Total Positions × 100 | 15% | Percentage | Quarterly |

---

## 9. KPI Hierarchy

### 9.1 Organizational KPI Tree

```
Enterprise BI System (Root)
│
├── Financial Performance
│   ├── Revenue
│   │   ├── Monthly Revenue (FIN-001)
│   │   ├── Quarterly Revenue (FIN-002)
│   │   └── Revenue Growth Rate (FIN-004)
│   │
│   ├── Profitability
│   │   ├── Gross Profit (FIN-010)
│   │   ├── Operating Profit (FIN-012)
│   │   └── Net Profit (FIN-014)
│   │
│   └── Cost Management
│       ├── Operating Costs (FIN-020)
│       └── CAC (FIN-023)
│
├── Sales Excellence
│   ├── Revenue
│   │   └── Revenue per Rep (SAL-020)
│   │
│   ├── Orders
│   │   ├── Total Orders (SAL-001)
│   │   └── AOV (SAL-002)
│   │
│   └── Performance
│       ├── Target Achievement (SAL-010)
│       └── Conversion Rate (SAL-011)
│
├── Customer Success
│   ├── Acquisition
│   │   ├── New Customers (CUS-001)
│   │   └── CAC (CUS-002)
│   │
│   ├── Retention
│   │   ├── Churn Rate (CUS-010)
│   │   └── Retention Rate (CUS-011)
│   │
│   └── Satisfaction
│       ├── NPS (CUS-020)
│       └── CSAT (CUS-021)
│
├── Operational Excellence
│   ├── Quality
│   │   ├── Defect Rate (OPS-010)
│   │   └── First Pass Yield (OPS-011)
│   │
│   └── Delivery
│       ├── OTD (OPS-020)
│       └── Order Fulfillment (OPS-021)
│
├── Marketing Effectiveness
│   ├── Awareness
│   │   ├── Website Traffic (MKT-001)
│   │   └── Social Followers (MKT-020)
│   │
│   └── Lead Generation
│       ├── MQLs (MKT-010)
│       └── Lead Conversion (MKT-011)
│
└── People & Culture
    ├── Workforce
    │   └── Headcount (HR-001)
    │
    ├── Retention
    │   └── Turnover Rate (HR-020)
    │
    └── Satisfaction
        └── eNPS (HR-031)
```

---

## 10. KPI Implementation Details

### 10.1 Data Sources for KPIs

| KPI Category | Primary Data Source | Secondary Sources |
|--------------|---------------------|-------------------|
| Financial | Sales Transactions | General Ledger |
| Sales | Orders Table | CRM System |
| Customer | Customers Table | Support Tickets |
| Operational | Production Data | ERP System |
| Marketing | Analytics Tools | CRM System |
| HR | HRIS System | Payroll Data |

### 10.2 KPI Calculation Frequency

| Frequency | KPIs | Description |
|-----------|------|-------------|
| Real-time | 5 | Critical operational metrics |
| Hourly | 10 | Dashboard refresh metrics |
| Daily | 15 | Daily operational metrics |
| Weekly | 20 | Performance tracking metrics |
| Monthly | 30 | Financial and review metrics |
| Quarterly | 25 | Strategic and trend metrics |

### 10.3 Alert Thresholds

| Threshold Type | Green | Yellow | Red |
|----------------|-------|--------|-----|
| Target Achievement | ≥100% | 90-99% | <90% |
| Rate Metrics | On Target | ±5% from Target | ±10% from Target |
| Time Metrics | ≤Target | Target + 10% | Target + 25% |
| Count Metrics | ≥Target | Target - 10% | Target - 25% |

---

## 11. Conclusion

### 11.1 Summary

This phase identified **50+ KPIs** across 6 major categories:
- **Financial KPIs:** 15 metrics covering revenue, profit, costs, and ratios
- **Sales KPIs:** 15 metrics covering volume, performance, team, and regional metrics
- **Customer KPIs:** 15 metrics covering acquisition, retention, and satisfaction
- **Operational KPIs:** 15 metrics covering production, quality, delivery, and inventory
- **Marketing KPIs:** 15 metrics covering digital, lead gen, social, and email
- **HR KPIs:** 15 metrics covering workforce, recruitment, retention, and satisfaction

### 11.2 Deliverables

| Deliverable | Status |
|-------------|--------|
| KPI Catalog | ✅ Complete |
| KPI Hierarchy | ✅ Complete |
| Calculation Formulas | ✅ Complete |
| Target Definitions | ✅ Complete |
| Threshold Settings | ✅ Complete |
| Data Source Mapping | ✅ Complete |

### 11.3 Next Steps

Phase 3 will focus on designing the data models to support these KPIs, including:
- Database schema design
- ETL pipeline implementation
- Data warehouse modeling
- Aggregation and calculation logic

---

**Report Prepared By:** [Student Name]  
**MCA Program**  
**Date:** July 5, 2025  
**Approved By:** [Project Guide Name]

---

*This report is part of the MCA project documentation requirements.*