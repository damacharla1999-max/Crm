import { Box, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Select, MenuItem, FormControl, InputLabel } from "@mui/material";
import { useNavigate } from "react-router-dom";
import Column from "../components/Column";
import { useCRM } from "../context/CRMContext";
import { useState } from "react";
import dayjs from "dayjs";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';

const statuses = [
  "Lead",
  "Contacted",
  "Demo Scheduled",
  "Converted",
  "Closed"
];

const KanbanBoard = () => {
  const { leads, updateLeadStatus, assignLead, addTask } = useCRM();
  const navigate = useNavigate();
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [selectedExecutive, setSelectedExecutive] = useState('');
  const [newTask, setNewTask] = useState({
    title: '',
    dueDate: dayjs().format('YYYY-MM-DD'),
    reminder: true
  });

  const executives = ['Anoosh', 'Rahul', 'Priya', 'Vikram', 'Sneha'];

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over) return;

    const draggedLeadId = active.id;
    const newStatus = over.id;

    // Find the lead and update its status
    const lead = leads.find(l => l.id === draggedLeadId);
    if (lead && lead.status !== newStatus) {
      updateLeadStatus(draggedLeadId, newStatus);
    }
  };

  const handleAssignLead = (lead) => {
    setSelectedLead(lead);
    setSelectedExecutive('');
    setAssignmentDialogOpen(true);
  };

  const handleAssignmentSubmit = () => {
    if (selectedLead && selectedExecutive) {
      assignLead(selectedLead.id, selectedExecutive);
      setAssignmentDialogOpen(false);
      setSelectedLead(null);
      setSelectedExecutive('');
    }
  };

  const handleAddTaskDialog = (lead) => {
    setSelectedLead(lead);
    setTaskDialogOpen(true);
  };

  const handleAddTask = () => {
    if (selectedLead && newTask.title) {
      addTask(selectedLead.id, {
        title: newTask.title,
        dueDate: newTask.dueDate,
        reminder: newTask.reminder,
        completed: false
      });
      
      setNewTask({
        title: '',
        dueDate: dayjs().format('YYYY-MM-DD'),
        reminder: true
      });
      setTaskDialogOpen(false);
      setSelectedLead(null);
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h4">Kanban Board</Typography>

      <Box display="flex" gap={2} mt={2} mb={3}>
        <Button variant="outlined" onClick={() => navigate("/")}>
          Dashboard
        </Button>
        <Button variant="contained" onClick={() => navigate("/calendar")}>
          Calendar
        </Button>
      </Box>

      <DndContext
        sensors={sensors}
        onDragEnd={handleDragEnd}
      >
        <Box display="flex" gap={2} mt={2}>
          {statuses.map(status => (
            <Column
              key={status}
              status={status}
              leads={leads.filter(l => l.status === status)}
              onAssignLead={handleAssignLead}
              onAddTask={handleAddTaskDialog}
            />
          ))}
        </Box>
      </DndContext>

      <Box>
        {/* Assignment Dialog */}
        <Dialog open={assignmentDialogOpen} onClose={() => {
          setAssignmentDialogOpen(false);
          setSelectedLead(null);
          setSelectedExecutive('');
        }}>
          <DialogTitle>Assign Lead to Executive</DialogTitle>
          <DialogContent>
            <Typography variant="body1" gutterBottom>
              Lead: {selectedLead?.name} - {selectedLead?.company}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Currently assigned to: {selectedLead?.assignedTo}
            </Typography>
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Assign to Executive</InputLabel>
              <Select
                value={selectedExecutive}
                onChange={(e) => setSelectedExecutive(e.target.value)}
                label="Assign to Executive"
              >
                {executives.map(exec => (
                  <MenuItem key={exec} value={exec}>
                    {exec}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => {
              setAssignmentDialogOpen(false);
              setSelectedLead(null);
              setSelectedExecutive('');
            }}>Cancel</Button>
            <Button onClick={handleAssignmentSubmit} variant="contained">Assign</Button>
          </DialogActions>
        </Dialog>

        {/* Add Task Dialog */}
        <Dialog open={taskDialogOpen} onClose={() => {
          setTaskDialogOpen(false);
          setSelectedLead(null);
          setNewTask({
            title: '',
            dueDate: dayjs().format('YYYY-MM-DD'),
            reminder: true
          });
        }} maxWidth="sm" fullWidth>
          <DialogTitle>Add Task for {selectedLead?.name}</DialogTitle>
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
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => {
              setTaskDialogOpen(false);
              setSelectedLead(null);
              setNewTask({
                title: '',
                dueDate: dayjs().format('YYYY-MM-DD'),
                reminder: true
              });
            }}>Cancel</Button>
            <Button onClick={handleAddTask} variant="contained">Add Task</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default KanbanBoard;