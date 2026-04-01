import React, { useEffect } from 'react';
import { Box, Alert, IconButton, Collapse, Typography } from '@mui/material';
import { Close, Notifications } from '@mui/icons-material';
import { useCRM } from '../context/CRMContext';

const NotificationCenter = () => {
  const { notifications, checkReminders, clearNotification } = useCRM();

  useEffect(() => {
    // Check reminders every minute
    const interval = setInterval(checkReminders, 60000);
    checkReminders(); // Initial check

    return () => clearInterval(interval);
  }, [checkReminders]);

  if (notifications.length === 0) return null;

  return (
    <Box
      position="fixed"
      top={20}
      right={20}
      zIndex={9999}
      sx={{ maxWidth: 400 }}
    >
      <Box display="flex" alignItems="center" gap={1} mb={1}>
        <Notifications color="warning" />
        <Typography variant="subtitle2" fontWeight="bold">
          Task Reminders ({notifications.length})
        </Typography>
      </Box>
      
      {notifications.map((notification) => (
        <Collapse key={notification.id} in={true}>
          <Alert
            severity="warning"
            action={
              <IconButton
                size="small"
                onClick={() => clearNotification(notification.id)}
              >
                <Close fontSize="small" />
              </IconButton>
            }
            sx={{ mb: 1 }}
          >
            {notification.message}
          </Alert>
        </Collapse>
      ))}
    </Box>
  );
};

export default NotificationCenter;
