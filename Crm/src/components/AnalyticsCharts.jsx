import { useMemo } from "react";
import { Box, Paper, Typography, Grid } from "@mui/material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
  AreaChart,
  Area
} from "recharts";
import { useCRM } from "../context/CRMContext";
import dayjs from 'dayjs';

const COLORS = ["#1976d2", "#9c27b0", "#ff9800", "#4caf50", "#f44336"];

const AnalyticsCharts = () => {
  const { leads } = useCRM();

  // Memoized Calculations (Important for performance)
  const { stageData, executiveData, taskMetrics, conversionRate, tasksOverTime } = useMemo(() => {
    const stageCount = {};
    const execCount = {};
    const taskStats = {
      total: 0,
      completed: 0,
      pending: 0,
      overdue: 0
    };

    leads.forEach(lead => {
      // Stage Count
      stageCount[lead.status] = (stageCount[lead.status] || 0) + 1;

      // Executive Performance
      execCount[lead.assignedTo] =
        (execCount[lead.assignedTo] || 0) + 1;

      // Task Metrics
      lead.tasks.forEach(task => {
        taskStats.total++;
        if (task.completed) {
          taskStats.completed++;
        } else {
          taskStats.pending++;
          if (dayjs(task.dueDate).isBefore(dayjs(), 'day')) {
            taskStats.overdue++;
          }
        }
      });
    });

    const stageData = Object.keys(stageCount).map(key => ({
      name: key,
      value: stageCount[key]
    }));

    const executiveData = Object.keys(execCount).map(key => ({
      name: key,
      leads: execCount[key]
    }));

    // Conversion Rate
    const totalLeads = leads.length;
    const convertedLeads = leads.filter(l => l.status === 'Converted').length;
    const conversionRateValue = totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(1) : 0;

    // Tasks Over Time (Last 7 days)
    const tasksOverTime = [];
    for (let i = 6; i >= 0; i--) {
      const date = dayjs().subtract(i, 'day');
      const dateStr = date.format('YYYY-MM-DD');
      const tasksDue = leads.flatMap(lead => 
        lead.tasks.filter(task => task.dueDate === dateStr)
      ).length;
      
      tasksOverTime.push({
        date: date.format('MMM DD'),
        tasks: tasksDue
      });
    }

    return { 
      stageData, 
      executiveData, 
      taskMetrics: taskStats,
      conversionRate: conversionRateValue,
      tasksOverTime
    };
  }, [leads]);

  return (
    <Box mt={4}>
      {/* Key Metrics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="primary">
              {conversionRate}%
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Conversion Rate
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="success.main">
              {taskMetrics.completed}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Completed Tasks
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="warning.main">
              {taskMetrics.pending}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Pending Tasks
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="error.main">
              {taskMetrics.overdue}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Overdue Tasks
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Charts Grid */}
      <Grid container spacing={3}>
        {/* Leads per Stage */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Leads per Stage
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={stageData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#1976d2" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Task Completion Pie Chart */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Task Completion Status
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Completed', value: taskMetrics.completed },
                    { name: 'Pending', value: taskMetrics.pending },
                    { name: 'Overdue', value: taskMetrics.overdue }
                  ]}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={80}
                  label
                >
                  <Cell fill="#4caf50" />
                  <Cell fill="#ff9800" />
                  <Cell fill="#f44336" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Tasks Over Time */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Tasks Due (Last 7 Days)
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={tasksOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="tasks" stroke="#9c27b0" fill="#9c27b0" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Executive Performance */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Executive Performance
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={executiveData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="leads" fill="#4caf50" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AnalyticsCharts;