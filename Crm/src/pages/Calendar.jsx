import React, { useState,useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useCRM } from '../context/CRMContext';
import dayjs from 'dayjs';

const Calendar = () => {
  const navigate = useNavigate();
  const { leads, addTask } = useCRM();
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    dueDate: dayjs().format('YYYY-MM-DD'),
    leadId: '',
    reminder: true
  });

        // Get current month days
  const currentMonth = useMemo(() => {
    const start = selectedDate.startOf('month');
    const end = selectedDate.endOf('month');
    const days = [];
    
    for (let date = start; date.isBefore(end) || date.isSame(end); date = date.add(1, 'day')) {
      const dateStr = date.format('YYYY-MM-DD');
      const tasksForDay = leads.flatMap(lead => 
        lead.tasks
          .filter(task => task.dueDate === dateStr && !task.completed)
          .map(task => ({ ...task, leadName: lead.name, leadId: lead.id }))
      );
      
      days.push({
        date: date.format('D'),
        dateStr,
        tasks: tasksForDay,
        isToday: date.isSame(dayjs(), 'day')
      });
    }
    
    return days;
  }, [selectedDate, leads]);

    const handleAddTask = () => {
    if (newTask.title && newTask.leadId) {
      addTask(newTask.leadId, {
        title: newTask.title,
        dueDate: newTask.dueDate,
        reminder: newTask.reminder,
        completed: false
      });
      
      setNewTask({
        title: '',
        dueDate: dayjs().format('YYYY-MM-DD'),
        leadId: '',
        reminder: true
      });
      setTaskDialogOpen(false);
    }
  };

    return (
    <Box p={3}>
      <Typography variant="h4">Calendar & Task Scheduling</Typography>

      <Box display="flex" gap={2} mt={2} mb={3}>
        <Button variant="outlined" onClick={() => navigate("/")}>
          Dashboard
        </Button>
        <Button variant="contained" onClick={() => navigate("/kanban")}>
          Kanban Board
        </Button>
        <Button 
          variant="contained" 
          color="primary" 
          onClick={() => setTaskDialogOpen(true)}
        >
          Add Task
        </Button>
      </Box>

      <Paper sx={{ p: 2 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">
            {selectedDate.format('MMMM YYYY')}
          </Typography>
          <Box>
            <Button onClick={() => setSelectedDate(selectedDate.subtract(1, 'month'))}>
              Previous
            </Button>
            <Button onClick={() => setSelectedDate(dayjs())}>
              Today
            </Button>
            <Button onClick={() => setSelectedDate(selectedDate.add(1, 'month'))}>
              Next
            </Button>
          </Box>
        </Box>

        <Grid container spacing={1}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <Grid size={{ xs: 12 / 7 }} key={day}>
              <Typography variant="subtitle2" align="center" fontWeight="bold">
                {day}
              </Typography>
            </Grid>
          ))}
          
          {currentMonth.map((day, index) => (
            <Grid size={{ xs: 12 / 7 }} key={day.dateStr}>
              <Paper
                sx={{
                  p: 1,
                  minHeight: 80,
                  bgcolor: day.isToday ? 'primary.light' : 'background.paper',
                  border: day.isToday ? 2 : 1,
                  borderColor: day.isToday ? 'primary.main' : 'grey.300'
                }}
              >
                <Typography variant="body2" fontWeight={day.isToday ? 'bold' : 'normal'}>
                  {day.date}
                </Typography>
                <Box mt={1}>
                  {day.tasks.slice(0, 2).map(task => (
                    <Chip
                      key={task.id}
                      label={task.title}
                      size="small"
                      sx={{
                        fontSize: '0.7rem',
                        height: 20,
                        mb: 0.5,
                        width: '100%',
                        '& .MuiChip-label': {
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }
                      }}
                    />
                  ))}
                  {day.tasks.length > 2 && (
                    <Typography variant="caption" color="text.secondary">
                      +{day.tasks.length - 2} more
                    </Typography>
                  )}
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Add Task Dialog */}
      <Dialog open={taskDialogOpen} onClose={() => setTaskDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Task</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Task Title"
            fullWidth
            variant="outlined"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            sx={{ mb: 2 }}
          />
          
          <TextField
            margin="dense"
            label="Due Date"
            type="date"
            fullWidth
            variant="outlined"
            value={newTask.dueDate}
            onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
            sx={{ mb: 2 }}
          />
          
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Assign to Lead</InputLabel>
            <Select
              value={newTask.leadId}
              onChange={(e) => setNewTask({ ...newTask, leadId: e.target.value })}
              label="Assign to Lead"
            >
              {leads.map(lead => (
                <MenuItem key={lead.id} value={lead.id}>
                  {lead.name} - {lead.company}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTaskDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddTask} variant="contained">Add Task</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Calendar;
