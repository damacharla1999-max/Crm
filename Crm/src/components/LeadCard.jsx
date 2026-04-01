import { Paper, Typography, Box, Chip } from "@mui/material";
import React, { useCallback, memo } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import dayjs from 'dayjs';

const LeadCard = memo(({ lead, onAssignLead, onAddTask }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: lead.id,
    data: {
      lead,
      type: 'lead'
    }
  });

  const handleAssignLead = useCallback(() => {
    onAssignLead?.(lead);
  }, [lead, onAssignLead]);

  const handleAddTask = useCallback(() => {
    onAddTask?.(lead);
  }, [lead, onAddTask]);

  const pendingTasks = lead.tasks?.filter(task => !task.completed) || [];
  const hasOverdueTasks = pendingTasks.some(task => 
    dayjs(task.dueDate).isBefore(dayjs(), 'day')
  );

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Paper
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={handleAssignLead}
      sx={{ 
        p: 1, 
        mt: 1,
        border: hasOverdueTasks ? 2 : 1,
        borderColor: hasOverdueTasks ? 'error.main' : 'grey.300',
        bgcolor: hasOverdueTasks ? 'error.light' : 'background.paper',
        cursor: isDragging ? 'grabbing' : 'grab',
        '&:hover': {
          bgcolor: hasOverdueTasks ? 'error.light' : 'action.hover'
        }
      }}
    >
      <Box>
        <Typography fontWeight="bold">{lead.name}</Typography>
        <Typography variant="caption" color="text.secondary">
          {lead.company}
        </Typography>
        <Typography variant="caption" display="block" color="primary">
          Assigned to: {lead.assignedTo}
        </Typography>
      </Box>
      
      {pendingTasks.length > 0 && (
        <Box mt={1}>
          <Typography variant="caption" fontWeight="bold">
            Tasks ({pendingTasks.length}):
          </Typography>
          {pendingTasks.slice(0, 2).map(task => (
            <Box key={task.id} display="flex" alignItems="center" mt={0.5}>
              <Chip
                label={task.title}
                size="small"
                color={dayjs(task.dueDate).isBefore(dayjs(), 'day') ? 'error' : 'default'}
                sx={{ fontSize: '0.6rem', height: 18 }}
              />
              <Typography variant="caption" ml={1}>
                {dayjs(task.dueDate).format('MM/DD')}
              </Typography>
            </Box>
          ))}
          {pendingTasks.length > 2 && (
            <Typography variant="caption" color="text.secondary">
              +{pendingTasks.length - 2} more
            </Typography>
          )}
        </Box>
      )}
    </Paper>
  );
});

export default LeadCard;