import { Paper, Typography } from "@mui/material";
import LeadCard from "./LeadCard";
import { memo } from "react";
import { useDroppable } from '@dnd-kit/core';

const Column = memo(({ status, leads, onAssignLead, onAddTask }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <Paper 
      ref={setNodeRef} 
      sx={{ 
        p: 2, 
        width: 250, 
        minHeight: 400,
        backgroundColor: isOver ? 'action.hover' : 'background.paper',
        border: isOver ? '2px solid #1976d2' : '1px solid #e0e0e0'
      }}
    >
      <Typography fontWeight="bold" mb={1}>
        {status} ({leads.length})
      </Typography>
      {leads.map(lead => (
        <LeadCard 
          key={lead.id} 
          lead={lead} 
          onAssignLead={onAssignLead}
          onAddTask={() => onAddTask(lead)}
        />
      ))}
    </Paper>
  );
});

export default Column;