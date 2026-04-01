import { createContext, useContext, useState, useCallback } from "react";
import dayjs from "dayjs";

const CRMContext = createContext();

const initialLeads = [
  {
    id: "1",
    name: "Infosys",
    company: "Infosys Ltd",
    status: "Lead",
    assignedTo: "Anoosh",
    tasks: [
      {
        id: "t1",
        title: "Initial Call",
        dueDate: dayjs().format("YYYY-MM-DD"),
        completed: false,
        reminder: true
      },
      {
        id: "t2",
        title: "Follow-up Email",
        dueDate: dayjs().add(1, 'day').format("YYYY-MM-DD"),
        completed: false,
        reminder: true
      }
    ]
  },
  {
    id: "2",
    name: "TCS",
    company: "Tata Consultancy",
    status: "Contacted",
    assignedTo: "Rahul",
    tasks: [
      {
        id: "t3",
        title: "Demo Preparation",
        dueDate: dayjs().add(2, 'day').format("YYYY-MM-DD"),
        completed: false,
        reminder: true
      }
    ]
  },
  {
    id: "3",
    name: "Wipro",
    company: "Wipro Ltd",
    status: "Demo Scheduled",
    assignedTo: "Priya",
    tasks: [
      {
        id: "t4",
        title: "Product Demo",
        dueDate: dayjs().add(3, 'day').format("YYYY-MM-DD"),
        completed: false,
        reminder: true
      }
    ]
  }
];

export const CRMProvider = ({ children }) => {
  const [leads, setLeads] = useState(initialLeads);
  const [notifications, setNotifications] = useState([]);

  // Update Lead Status (Drag & Drop)
  const updateLeadStatus = useCallback((leadId, newStatus) => {
    setLeads(prev =>
      prev.map(lead =>
        lead.id === leadId ? { ...lead, status: newStatus } : lead
      )
    );
  }, []);

  // Add Task to Lead
  const addTask = useCallback((leadId, task) => {
    setLeads(prev =>
      prev.map(lead =>
        lead.id === leadId
          ? { 
              ...lead, 
              tasks: [...lead.tasks, { 
                ...task, 
                id: `t${lead.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}` 
              }] 
            }
          : lead
      )
    );
  }, []);

  // Update Task Status
  const updateTaskStatus = useCallback((leadId, taskId, completed) => {
    setLeads(prev =>
      prev.map(lead =>
        lead.id === leadId
          ? {
              ...lead,
              tasks: lead.tasks.map(task =>
                task.id === taskId ? { ...task, completed } : task
              )
            }
          : lead
      )
    );
  }, []);

  // Assign Lead to Executive
  const assignLead = useCallback((leadId, executive) => {
    setLeads(prev =>
      prev.map(lead =>
        lead.id === leadId ? { ...lead, assignedTo: executive } : lead
      )
    );
  }, []);

  // Check for task reminders
  const checkReminders = useCallback(() => {
    const today = dayjs().format('YYYY-MM-DD');
    const newNotifications = [];

    leads.forEach(lead => {
      lead.tasks.forEach(task => {
        if (!task.completed && task.reminder && task.dueDate === today) {
          // Check if notification already exists for this task
          const existingNotification = notifications.find(
            n => n.leadId === lead.id && n.taskId === task.id
          );
          
          if (!existingNotification) {
            // Create a unique ID using lead ID, task ID, and timestamp
            const uniqueId = `n${lead.id}-${task.id}-${Date.now()}`;
            newNotifications.push({
              id: uniqueId,
              type: 'reminder',
              message: `Task "${task.title}" for ${lead.name} is due today!`,
              leadId: lead.id,
              taskId: task.id
            });
          }
        }
      });
    });

    if (newNotifications.length > 0) {
      setNotifications(prev => [...prev, ...newNotifications]);
    }
  }, [leads, notifications]);

  // Clear notification
  const clearNotification = useCallback((notificationId) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  }, []);

  return (
    <CRMContext.Provider
      value={{
        leads,
        notifications,
        updateLeadStatus,
        addTask,
        updateTaskStatus,
        assignLead,
        checkReminders,
        clearNotification
      }}
    >
      {children}
    </CRMContext.Provider>
  );
};

export const useCRM = () => useContext(CRMContext);