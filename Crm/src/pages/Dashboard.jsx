import { useMemo, useState } from "react";
import { 
  Box, 
  Typography, 
  Paper, 
  Button, 
  Card, 
  CardContent, 
  Chip, 
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useCRM } from "../context/CRMContext";
import AnalyticsCharts from "../components/AnalyticsCharts";
import dayjs from "dayjs";

const Dashboard = () => {
  const { leads } = useCRM();
  const navigate = useNavigate();

  // Task table state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const stats = useMemo(() => {
    const total = leads.length;
    const converted = leads.filter(l => l.status === "Converted").length;
    const closed = leads.filter(l => l.status === "Closed").length;

    return { total, converted, closed };
  }, [leads]);

  // Get all tasks with lead information
  const allTasks = useMemo(() => {
    const today = dayjs().format('YYYY-MM-DD');
    const tasks = [];
    
    leads.forEach(lead => {
      lead.tasks.forEach(task => {
        tasks.push({
          ...task,
          leadName: lead.name,
          leadCompany: lead.company,
          leadId: lead.id,
          leadStatus: lead.status,
          assignedTo: lead.assignedTo,
          daysUntilDue: dayjs(task.dueDate).diff(today, 'day')
        });
      });
    });
    
    return tasks;
  }, [leads]);

  // Filter tasks based on status and search
  const filteredTasks = useMemo(() => {
    let filtered = allTasks;
    
    // Filter by completion status
    if (filterStatus === 'completed') {
      filtered = filtered.filter(task => task.completed);
    } else if (filterStatus === 'pending') {
      filtered = filtered.filter(task => !task.completed);
    }
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.leadName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.leadCompany.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    return filtered.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }, [allTasks, filterStatus, searchTerm]);

  // Pagination
  const paginatedTasks = useMemo(() => {
    return filteredTasks.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredTasks, page, rowsPerPage]);

  const upcomingTasks = useMemo(() => {
    return allTasks
      .filter(task => !task.completed)
      .sort((a, b) => a.daysUntilDue - b.daysUntilDue)
      .slice(0, 10);
  }, [allTasks]);

  const getTaskPriorityColor = (daysUntilDue) => {
    if (daysUntilDue < 0) return 'error';
    if (daysUntilDue === 0) return 'warning';
    if (daysUntilDue <= 2) return 'info';
    return 'default';
  };

  const getTaskPriorityText = (daysUntilDue) => {
    if (daysUntilDue < 0) return 'Overdue';
    if (daysUntilDue === 0) return 'Due Today';
    if (daysUntilDue === 1) return 'Due Tomorrow';
    return `Due in ${daysUntilDue} days`;
  };

  return (
    <Box p={3}>
      <Typography variant="h4">Analytics Dashboard</Typography>

      <Box display="flex" gap={2} mt={2} mb={3}>
        <Button variant="contained" onClick={() => navigate("/kanban")}>
          Kanban Board
        </Button>
        <Button variant="outlined" onClick={() => navigate("/calendar")}>
          Calendar
        </Button>
      </Box>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              All Tasks ({filteredTasks.length})
            </Typography>
            
            {/* Filters */}
            <Box display="flex" gap={2} mb={3} flexWrap="wrap">
              <TextField
                label="Search tasks..."
                variant="outlined"
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ minWidth: 200 }}
              />
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterStatus}
                  label="Status"
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="all">All Tasks</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Task Table */}
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Task Title</TableCell>
                    <TableCell>Lead</TableCell>
                    <TableCell>Company</TableCell>
                    <TableCell>Assigned To</TableCell>
                    <TableCell>Due Date</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Priority</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedTasks.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                          No tasks found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedTasks.map((task) => (
                      <TableRow key={`${task.leadId}-${task.id}`}>
                        <TableCell>
                          <Typography variant="body2" fontWeight={task.completed ? 'normal' : 'bold'}>
                            {task.title}
                          </Typography>
                        </TableCell>
                        <TableCell>{task.leadName}</TableCell>
                        <TableCell>{task.leadCompany}</TableCell>
                        <TableCell>{task.assignedTo || 'Unassigned'}</TableCell>
                        <TableCell>
                          {dayjs(task.dueDate).format('MMM DD, YYYY')}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={task.completed ? 'Completed' : 'Pending'}
                            color={task.completed ? 'success' : 'warning'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={getTaskPriorityText(task.daysUntilDue)}
                            color={getTaskPriorityColor(task.daysUntilDue)}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            
            {/* Pagination */}
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={filteredTasks.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(event, newPage) => setPage(newPage)}
              onRowsPerPageChange={(event) => {
                setRowsPerPage(parseInt(event.target.value, 10));
                setPage(0);
              }}
            />
          </Paper>
        </Grid>
        
        <Grid size={{ xs: 12, md: 8 }}>
          <AnalyticsCharts />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2, maxHeight: 600, overflow: 'auto' }}>
            <Typography variant="h6" gutterBottom>
              Upcoming Tasks ({upcomingTasks.length})
            </Typography>
            {upcomingTasks.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No upcoming tasks
              </Typography>
            ) : (
              upcomingTasks.map((task) => (
                <Card key={task.id} sx={{ mb: 2 }}>
                  <CardContent sx={{ pb: 2, '&:last-child': { pb: 2 } }}>
                    <Typography variant="subtitle2" fontWeight="bold">
                      {task.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {task.leadName}
                    </Typography>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="caption">
                        {dayjs(task.dueDate).format('MMM DD, YYYY')}
                      </Typography>
                      <Chip 
                        label={getTaskPriorityText(task.daysUntilDue)}
                        color={getTaskPriorityColor(task.daysUntilDue)}
                        size="small"
                      />
                    </Box>
                  </CardContent>
                </Card>
              ))
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );

};

export default Dashboard;